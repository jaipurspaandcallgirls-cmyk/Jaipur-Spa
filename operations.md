# Operations

## Deploy environments

Use separate Cloudflare projects (and separate domains) for development and production.

- Public: `www.example.com` (replace with verified domain before launch)

Preserve all existing GoDaddy DNS/email records when moving DNS management to Cloudflare.

## Deployments

1. Run `npm ci` and `npm run build`.
2. Verify `dist/` contains `index.html`, `_headers`, `sitemap.xml`, `robots.txt`, and `images/` with all 59 JPEGs.
3. Deploy `dist/` via `.github/workflows/deploy.yml` (Workers Static Assets) or upload the folder directly to Cloudflare Pages.
4. Smoke-check the homepage, `/profiles/`, `/services/`, `/gallery/`, a direct image URL, and the WhatsApp/Telegram links.

## Updates

- Photos: replace files in `public/images/models/` or `public/images/gallery/` and update `src/data/localImages.ts` if filenames or dimensions change.
- Text, pricing, therapist details: edit `src/data/services.ts`, `src/data/team.ts`, and `src/data/faq.ts`.
- Contact links: edit `src/config/site.ts`.
- Domain/canonical URLs: update `astro.config.mjs`, `src/config/site.ts`, `public/sitemap.xml`, and `public/robots.txt`, then rebuild and redeploy.

## Monitoring

- Check the public homepage and representative detail routes (`/profiles/model-1/`, `/services/relaxation-massage/`).
- Monitor Cloudflare request counts, cache hit ratio, and error rates.
- Verify that the live domain does not return `X-Robots-Tag: noindex` once a custom domain is attached.

## Search visibility (legitimate spa queries)

- Attach a custom professional domain so search engines can index the site.
- Verify the domain in Google Search Console and submit `sitemap.xml`.
- Create and verify a Google Business Profile with real business name, address, phone, hours, and genuine customer photos/reviews.
- Keep local business details consistent across Google Maps and local directories.
