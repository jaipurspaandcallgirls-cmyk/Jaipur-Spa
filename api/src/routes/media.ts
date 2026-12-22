import { Hono } from "hono";
import { z } from "zod";
import type { Bindings } from "../db";
import { createDatabase } from "../db";
import { isLocalDevelopmentRequest } from "../auth";

export const mediaRoutes = new Hono<{ Bindings: Bindings }>();

mediaRoutes.get("/:profileId/:filename", async (c) => {
  const profileId = z.string().uuid().safeParse(c.req.param("profileId"));
  const filename = z.string().regex(/^[0-9a-f-]+\.(jpg|png|webp)$/).safeParse(c.req.param("filename"));
  if (!profileId.success || !filename.success) return c.json({ error: "Image not found" }, 404);
  if (!c.env.R2_BUCKET) return c.json({ error: "R2 bucket binding is not configured" }, 503);

  const objectKey = `profiles/${profileId.data}/${filename.data}`;
  const localPreview = isLocalDevelopmentRequest(c.req.url, c.env.LOCAL_DEV_AUTH);
  const sql = createDatabase(c.env.DATABASE_URL);
  const [image] = await sql`
    SELECT i.object_key, i.mime_type, p.status
    FROM profile_images i
    JOIN profiles p ON p.id = i.profile_id
    WHERE i.profile_id = ${profileId.data}::uuid
      AND i.object_key = ${objectKey}
      AND (p.status = 'PUBLISHED' OR ${localPreview})
    LIMIT 1
  `;
  if (!image) return c.json({ error: "Image not found" }, 404);

  const object = await c.env.R2_BUCKET.get(objectKey);
  if (!object) return c.json({ error: "Image object not found" }, 404);

  return new Response(object.body, {
    headers: {
      "Cache-Control": image.status === "PUBLISHED" ? "public, max-age=3600" : "private, no-store",
      "Content-Type": object.httpMetadata?.contentType ?? image.mime_type,
      "ETag": object.httpEtag,
      "X-Content-Type-Options": "nosniff",
    },
  });
});
