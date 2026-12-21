import { Hono } from "hono";
import { z } from "zod";
import type { Bindings } from "../db";
import { createDatabase } from "../db";
import { requireAdmin, type AuthIdentity } from "../auth";

export const adminRoutes = new Hono<{
  Bindings: Bindings;
  Variables: { identity: AuthIdentity };
}>();

adminRoutes.use("*", requireAdmin());

const profileSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),
  description: z.string().max(5000).default(""),
  seoTitle: z.string().max(160).default(""),
  seoDescription: z.string().max(320).default(""),
  categoryId: z.string().uuid().nullable().optional(),
  adultVerified: z.boolean().default(false),
  consentDocumented: z.boolean().default(false),
});

adminRoutes.get("/me", (c) => c.json({ data: c.get("identity") }));

adminRoutes.get("/dashboard", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const [counts] = await sql`
    SELECT
      COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published_profiles,
      COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS draft_profiles,
      COUNT(*) FILTER (WHERE status = 'ARCHIVED')::int AS archived_profiles
    FROM profiles
  `;
  const [imageCounts] = await sql`SELECT COUNT(*)::int AS total_images FROM profile_images`;
  const recent = await sql`
    SELECT id, action, entity_type, entity_id, created_at
    FROM admin_audit_logs
    ORDER BY created_at DESC
    LIMIT 10
  `;
  return c.json({
    data: {
      ...counts,
      totalImages: imageCounts.total_images,
      recent,
    },
  });
});

adminRoutes.get("/profiles", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const profiles = await sql`
    SELECT id, title, slug, description, seo_title, seo_description,
           status, adult_verified, consent_documented, published_at, updated_at
    FROM profiles
    ORDER BY updated_at DESC
  `;
  return c.json({ data: profiles });
});

adminRoutes.post("/profiles", async (c) => {
  const parsed = profileSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: "Invalid profile data", details: parsed.error.flatten() }, 400);

  const identity = c.get("identity");
  const sql = createDatabase(c.env.DATABASE_URL);
  const values = parsed.data;
  const [profile] = await sql`
    INSERT INTO profiles (
      category_id, title, slug, description, seo_title, seo_description,
      status, adult_verified, consent_documented, created_by, updated_by
    ) VALUES (
      ${values.categoryId ?? null}, ${values.title}, ${values.slug}, ${values.description},
      ${values.seoTitle}, ${values.seoDescription}, 'DRAFT',
      ${values.adultVerified}, ${values.consentDocumented},
      ${identity.id}::uuid, ${identity.id}::uuid
    )
    RETURNING *
  `;
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'PROFILE_CREATED', 'profile', ${profile.id}::text,
      ${JSON.stringify({ slug: profile.slug })}::jsonb)
  `;
  return c.json({ data: profile }, 201);
});

adminRoutes.patch("/profiles/:id", async (c) => {
  const parsed = profileSchema.partial().safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: "Invalid profile data", details: parsed.error.flatten() }, 400);

  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const values = parsed.data;
  const [profile] = await sql`
    UPDATE profiles
    SET
      title = COALESCE(${values.title ?? null}, title),
      slug = COALESCE(${values.slug ?? null}, slug),
      description = COALESCE(${values.description ?? null}, description),
      seo_title = COALESCE(${values.seoTitle ?? null}, seo_title),
      seo_description = COALESCE(${values.seoDescription ?? null}, seo_description),
      category_id = COALESCE(${values.categoryId ?? null}, category_id),
      adult_verified = COALESCE(${values.adultVerified ?? null}, adult_verified),
      consent_documented = COALESCE(${values.consentDocumented ?? null}, consent_documented),
      updated_at = now()
    WHERE id = ${id}::uuid
    RETURNING *
  `;
  if (!profile) return c.json({ error: "Profile not found" }, 404);
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'PROFILE_UPDATED', 'profile', ${id},
      ${JSON.stringify(parsed.data)}::jsonb)
  `;
  return c.json({ data: profile });
});

adminRoutes.post("/profiles/:id/publish", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const [profile] = await sql`
    UPDATE profiles
    SET status = 'PUBLISHED', published_at = now(), archived_at = NULL, updated_at = now()
    WHERE id = ${id}::uuid
      AND adult_verified = true
      AND consent_documented = true
    RETURNING *
  `;
  if (!profile) {
    return c.json({ error: "Profile cannot be published. Adult verification and consent are required." }, 409);
  }
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'PROFILE_PUBLISHED', 'profile', ${id}, '{}'::jsonb)
  `;
  return c.json({ data: profile });
});

adminRoutes.post("/profiles/:id/unpublish", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const [profile] = await sql`
    UPDATE profiles
    SET status = 'DRAFT', published_at = NULL, updated_at = now()
    WHERE id = ${id}::uuid
      AND status = 'PUBLISHED'
    RETURNING *
  `;
  if (!profile) return c.json({ error: "Published profile not found" }, 404);
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'PROFILE_UNPUBLISHED', 'profile', ${id}, '{}'::jsonb)
  `;
  return c.json({ data: profile });
});

adminRoutes.post("/profiles/:id/archive", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const [profile] = await sql`
    UPDATE profiles
    SET status = 'ARCHIVED', archived_at = now(), updated_at = now()
    WHERE id = ${id}::uuid
    RETURNING *
  `;
  if (!profile) return c.json({ error: "Profile not found" }, 404);
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'PROFILE_ARCHIVED', 'profile', ${id}, '{}'::jsonb)
  `;
  return c.json({ data: profile });
});

adminRoutes.post("/profiles/:id/restore", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const [profile] = await sql`
    UPDATE profiles
    SET status = 'DRAFT', archived_at = NULL, published_at = NULL, updated_at = now()
    WHERE id = ${id}::uuid
      AND status = 'ARCHIVED'
    RETURNING *
  `;
  if (!profile) return c.json({ error: "Archived profile not found" }, 404);
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'PROFILE_RESTORED', 'profile', ${id}, '{}'::jsonb)
  `;
  return c.json({ data: profile });
});

const administratorSchema = z.object({
  subject: z.string().trim().min(1).max(255),
  email: z.string().email(),
  displayName: z.string().trim().min(2).max(160),
  role: z.enum(["SUPER_ADMIN", "ADMIN"]),
});

adminRoutes.use("/administrators/*", requireAdmin("SUPER_ADMIN"));

adminRoutes.post("/administrators", async (c) => {
  const parsed = administratorSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: "Invalid administrator data", details: parsed.error.flatten() }, 400);
  const sql = createDatabase(c.env.DATABASE_URL);
  const identity = c.get("identity");
  const values = parsed.data;
  const [user] = await sql`
    INSERT INTO admin_users (cloudflare_subject, email, display_name, role)
    VALUES (${values.subject}, ${values.email}, ${values.displayName}, ${values.role})
    ON CONFLICT (cloudflare_subject) DO UPDATE
      SET email = EXCLUDED.email, display_name = EXCLUDED.display_name,
          role = EXCLUDED.role, disabled_at = NULL, updated_at = now()
    RETURNING *
  `;
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'ADMINISTRATOR_UPSERTED', 'admin_user', ${user.id}::text,
      ${JSON.stringify({ role: values.role, email: values.email })}::jsonb)
  `;
  return c.json({ data: user }, 201);
});

adminRoutes.post("/administrators/:id/disable", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const id = c.req.param("id");
  const [user] = await sql`
    UPDATE admin_users
    SET disabled_at = now(), updated_at = now()
    WHERE id = ${id}::uuid
    RETURNING *
  `;
  if (!user) return c.json({ error: "Administrator not found" }, 404);
  const identity = c.get("identity");
  await sql`
    INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
    VALUES (${identity.id}::uuid, 'ADMINISTRATOR_DISABLED', 'admin_user', ${id}, '{}'::jsonb)
  `;
  return c.json({ data: user });
});
