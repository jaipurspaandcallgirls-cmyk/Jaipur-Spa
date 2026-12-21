import type { NeonQueryFunction } from "@neondatabase/serverless";

export const publicRepository = (sql: NeonQueryFunction<false, false>) => ({
  async listPublishedProfiles() {
    return sql`
      SELECT p.id, p.title, p.slug, p.description, p.published_at,
             i.id AS primary_image_id, i.media_url, i.alt_text
      FROM profiles p
      LEFT JOIN profile_images i
        ON i.profile_id = p.id AND i.is_primary = true
      WHERE p.status = 'PUBLISHED'
        AND p.adult_verified = true
        AND p.consent_documented = true
      ORDER BY p.published_at DESC NULLS LAST, p.title ASC
    `;
  },

  async getPublishedProfile(slug: string) {
    const rows = await sql`
      SELECT p.id, p.title, p.slug, p.description, p.seo_title,
             p.seo_description, p.published_at
      FROM profiles p
      WHERE p.slug = ${slug}
        AND p.status = 'PUBLISHED'
        AND p.adult_verified = true
        AND p.consent_documented = true
      LIMIT 1
    `;
    if (!rows[0]) return null;

    const images = await sql`
      SELECT id, media_url, alt_text, width, height, sort_order
      FROM profile_images
      WHERE profile_id = ${rows[0].id}
      ORDER BY sort_order ASC, created_at ASC
    `;

    return { ...rows[0], images };
  },

  async listPublishedServices() {
    return sql`
      SELECT id, title, slug, description
      FROM services
      WHERE status = 'PUBLISHED'
      ORDER BY sort_order ASC, title ASC
    `;
  },
});
