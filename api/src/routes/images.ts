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
