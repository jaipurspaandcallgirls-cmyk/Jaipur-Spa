import { Hono } from "hono";
import { AwsClient } from "aws4fetch";
import { z } from "zod";
import type { Bindings } from "../db";
import { createDatabase } from "../db";
import { requireAdmin, type AuthIdentity } from "../auth";

export const imageRoutes = new Hono<{
  Bindings: Bindings;
  Variables: { identity: AuthIdentity };
}>();

imageRoutes.use("*", requireAdmin());

const presignSchema = z.object({
  profileId: z.string().uuid(),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  byteSize: z.number().int().positive().max(15 * 1024 * 1024),
  filename: z.string().trim().min(1).max(255),
});

const uploadSchema = z.object({
  profileId: z.string().uuid(),
  altText: z.string().trim().max(300).default(""),
  isPrimary: z.enum(["true", "false"]).default("false"),
});

imageRoutes.get("/", async (c) => {
  const parsed = z.string().uuid().safeParse(c.req.query("profileId"));
  if (!parsed.success) return c.json({ error: "A valid profileId is required" }, 400);

  const sql = createDatabase(c.env.DATABASE_URL);
  const images = await sql`
    SELECT id, profile_id, object_key, media_url, alt_text, mime_type, byte_size,
           width, height, sort_order, is_primary, created_at
    FROM profile_images
    WHERE profile_id = ${parsed.data}::uuid
    ORDER BY is_primary DESC, sort_order ASC, created_at ASC
  `;
  return c.json({ data: images });
});

imageRoutes.post("/presign", async (c) => {
  const parsed = presignSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: "Invalid upload", details: parsed.error.flatten() }, 400);

  const accountId = c.env.R2_ACCOUNT_ID;
  const accessKey = c.env.R2_ACCESS_KEY_ID;
  const secretKey = c.env.R2_SECRET_ACCESS_KEY;
  const bucket = c.env.R2_BUCKET_NAME;
  if (!accountId || !accessKey || !secretKey || !bucket) {
    return c.json({ error: "R2 upload is not configured" }, 503);
  }

  const values = parsed.data;
  const extension = values.mimeType === "image/png" ? "png" : values.mimeType === "image/webp" ? "webp" : "jpg";
  const objectKey = `profiles/${values.profileId}/${crypto.randomUUID()}.${extension}`;
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  const url = new URL(`${endpoint}/${bucket}/${objectKey}`);
  url.searchParams.set("X-Amz-Expires", "900");

  const aws = new AwsClient({
    accessKeyId: accessKey,
    secretAccessKey: secretKey,
    service: "s3",
    region: "auto",
  });
  const signed = await aws.sign(new Request(url, { method: "PUT" }), {
    aws: { signQuery: true },
  });

  return c.json({
    data: {
      uploadUrl: signed.url,
      objectKey,
      expiresInSeconds: 900,
    },
  });
});

imageRoutes.post("/upload", async (c) => {
  if (!c.env.R2_BUCKET) return c.json({ error: "R2 bucket binding is not configured" }, 503);
  if (!c.req.header("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
    return c.json({ error: "Expected a multipart image upload" }, 415);
  }

  const form = await c.req.formData();
  const parsed = uploadSchema.safeParse({
    profileId: form.get("profileId"),
    altText: form.get("altText") ?? "",
    isPrimary: form.get("isPrimary") ?? "false",
  });
  const file = form.get("file");
  if (!parsed.success || !(file instanceof File)) {
    return c.json({ error: "Invalid image upload", details: parsed.success ? undefined : parsed.error.flatten() }, 400);
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size < 1 || file.size > 15 * 1024 * 1024) {
    return c.json({ error: "Use a JPEG, PNG, or WebP image up to 15 MB" }, 400);
  }

  const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const validSignature = file.type === "image/jpeg"
    ? signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff
    : file.type === "image/png"
      ? signature.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => signature[index] === byte)
      : signature.length >= 12
        && String.fromCharCode(...signature.slice(0, 4)) === "RIFF"
        && String.fromCharCode(...signature.slice(8, 12)) === "WEBP";
  if (!validSignature) return c.json({ error: "The file contents do not match a supported image format" }, 400);

  const sql = createDatabase(c.env.DATABASE_URL);
  const [profile] = await sql`
    SELECT id FROM profiles
    WHERE id = ${parsed.data.profileId}::uuid AND status <> 'ARCHIVED'
  `;
  if (!profile) return c.json({ error: "Profile not found or archived" }, 404);

  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const objectKey = `profiles/${parsed.data.profileId}/${crypto.randomUUID()}.${extension}`;
  await c.env.R2_BUCKET.put(objectKey, file.stream(), {
    httpMetadata: { contentType: file.type },
  });

  const mediaUrl = new URL(
    `/v1/media/${parsed.data.profileId}/${objectKey.split("/").pop()}`,
    c.req.url,
  ).toString();
  if (parsed.data.isPrimary === "true") {
    await sql`UPDATE profile_images SET is_primary = false WHERE profile_id = ${parsed.data.profileId}::uuid`;
  }
  const [image] = await sql`
    INSERT INTO profile_images (
      profile_id, object_key, media_url, alt_text, mime_type, byte_size,
      is_primary, thumbnail_url, medium_url, large_url
    ) VALUES (
      ${parsed.data.profileId}::uuid, ${objectKey}, ${mediaUrl}, ${parsed.data.altText},
      ${file.type}, ${file.size}, ${parsed.data.isPrimary === "true"},
      ${`${mediaUrl}?width=320&format=webp`}, ${`${mediaUrl}?width=800&format=webp`},
      ${`${mediaUrl}?width=1600&format=avif`}
    )
    RETURNING *
  `;
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'IMAGE_UPLOADED', 'profile_image', ${image.id}::text,
      ${JSON.stringify({ objectKey, profileId: parsed.data.profileId })}::jsonb)
  `;
  return c.json({ data: image }, 201);
});

const imageRecordSchema = z.object({
  profileId: z.string().uuid(),
  objectKey: z.string().regex(/^profiles\/[0-9a-f-]+\/[0-9a-f-]+\.(jpg|png|webp)$/),
  mediaUrl: z.string().url(),
  altText: z.string().trim().max(300).default(""),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  byteSize: z.number().int().positive().max(15 * 1024 * 1024),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  isPrimary: z.boolean().default(false),
});

imageRoutes.post("/confirm", async (c) => {
  const parsed = imageRecordSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: "Invalid image metadata", details: parsed.error.flatten() }, 400);

  const sql = createDatabase(c.env.DATABASE_URL);
  const identity = c.get("identity");
  const values = parsed.data;
  if (values.isPrimary) {
    await sql`UPDATE profile_images SET is_primary = false WHERE profile_id = ${values.profileId}::uuid`;
  }
  const mediaDomain = c.env.MEDIA_DOMAIN?.replace(/\/$/, "");
  const baseUrl = mediaDomain ? `${mediaDomain}/${values.objectKey}` : values.mediaUrl;
  const [image] = await sql`
    INSERT INTO profile_images (
      profile_id, object_key, media_url, alt_text, mime_type, byte_size,
      width, height, is_primary, thumbnail_url, medium_url, large_url
    ) VALUES (
      ${values.profileId}::uuid, ${values.objectKey}, ${baseUrl}, ${values.altText},
      ${values.mimeType}, ${values.byteSize}, ${values.width ?? null}, ${values.height ?? null},
      ${values.isPrimary}, ${`${baseUrl}?width=320&format=webp`},
      ${`${baseUrl}?width=800&format=webp`}, ${`${baseUrl}?width=1600&format=avif`}
    )
    RETURNING *
  `;
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'IMAGE_UPLOADED', 'profile_image', ${image.id}::text,
      ${JSON.stringify({ objectKey: values.objectKey, profileId: values.profileId })}::jsonb)
  `;
  return c.json({ data: image }, 201);
});

imageRoutes.delete("/:id", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const [image] = await sql`
    DELETE FROM profile_images WHERE id = ${id}::uuid
    RETURNING object_key
  `;
  if (!image) return c.json({ error: "Image not found" }, 404);

  if (c.env.R2_BUCKET) {
    await c.env.R2_BUCKET.delete(image.object_key);
  }
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'IMAGE_DELETED', 'profile_image', ${id},
      ${JSON.stringify({ objectKey: image.object_key })}::jsonb)
  `;
  return c.json({ data: { deleted: true } });
});

imageRoutes.get("/:id/content", async (c) => {
  if (!c.env.R2_BUCKET) return c.json({ error: "R2 bucket binding is not configured" }, 503);
  const parsed = z.string().uuid().safeParse(c.req.param("id"));
  if (!parsed.success) return c.json({ error: "Image not found" }, 404);

  const sql = createDatabase(c.env.DATABASE_URL);
  const [image] = await sql`
    SELECT object_key FROM profile_images WHERE id = ${parsed.data}::uuid
  `;
  if (!image) return c.json({ error: "Image not found" }, 404);
  const object = await c.env.R2_BUCKET.get(image.object_key);
  if (!object) return c.json({ error: "Image object not found" }, 404);

  return new Response(object.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "ETag": object.httpEtag,
      "X-Content-Type-Options": "nosniff",
    },
  });
});

imageRoutes.patch("/:id/reorder", async (c) => {
  const parsed = z.object({ sortOrder: z.number().int().min(0), isPrimary: z.boolean().optional() }).safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: "Invalid reorder data" }, 400);
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const values = parsed.data;
  const [image] = await sql`
    SELECT profile_id FROM profile_images WHERE id = ${id}::uuid
  `;
  if (!image) return c.json({ error: "Image not found" }, 404);
  if (values.isPrimary) {
    await sql`UPDATE profile_images SET is_primary = false WHERE profile_id = ${image.profile_id}::uuid`;
  }
  const [updated] = await sql`
    UPDATE profile_images
    SET sort_order = ${values.sortOrder},
        is_primary = COALESCE(${values.isPrimary ?? null}, is_primary),
        updated_at = now()
    WHERE id = ${id}::uuid
    RETURNING *
  `;
  return c.json({ data: updated });
});
