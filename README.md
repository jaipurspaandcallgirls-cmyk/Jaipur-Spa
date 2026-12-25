# Jaipur Spa

Public static Astro website for a premium spa and wellness appointment-enquiry brand in Jaipur, Rajasthan. No backend, database, R2 bucket, or admin panel is required — all content and photographs are served as static assets.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:4321`.

## Production build

```bash
npm run build
npm run preview
```

The build outputs `dist/` (22 HTML pages, static assets, and `images/`).

## Contact configuration

Update `src/config/site.ts`:

- `whatsappNumber`: country-code digits only, for example `919876543210`
- `telegramLink`: the complete verified Telegram URL
- `email`: verified public email
- `canonicalBase`: the live public domain

Do not add placeholder or invented contact information.

## Site content (sample)

Professional spa and wellness content lives in `src/data/`:

- `src/data/services.ts` — 6 treatments with durations, **indicative** INR pricing, benefits, what to expect, and preparation notes.
- `src/data/team.ts` — illustrative sample therapist profiles for the six local image folders (name, role, experience, languages, specialties, treatments offered). **Replace with verified staff details and documented photo consent before launch.**
- `src/data/faq.ts` — booking, pricing, hygiene, suitability, and cancellation FAQs.
- `src/data/localImages.ts` — photo catalogue with paths, pixel dimensions, alt text, and original filenames.

All prices, names, experience, and languages are sample placeholder content and must be reviewed and confirmed by the business before publishing.

## Local images

The public website serves all model and gallery photographs from local static files in `public/images/`:

- `public/images/models/model-1/` … `model-6/` — individual therapist galleries (27 unique photos)
- `public/images/gallery/` — general gallery (32 photos)

Source photos are in `D:\Himmat\images` (copied with sequential names and deduplicated; the original filenames are recorded in `src/data/localImages.ts`). Edit titles, descriptions, or image entries in `src/data/localImages.ts`. Image URL resolution is controlled by `src/config/media.ts` (`mode: "local"`).

Upload `dist/` (or `public/images/` alongside the built site) to your hosting platform — no R2 bucket or media domain is needed. `public/_headers` applies immutable caching to `_astro` assets and CDN caching to `/images/*`.

To move to a CDN later: upload the photos, replace `src` values in `src/data/localImages.ts` with the media URLs, and set `mode: "remote"` plus `remoteBaseUrl` in `src/config/media.ts`.

## Deployment

`public-worker/wrangler.toml` serves `dist/` as Cloudflare Workers Static Assets, and `.github/workflows/deploy.yml` deploys it on pushes to `main` when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets are configured. The Worker adds `X-Robots-Tag: noindex, nofollow` only on `*.workers.dev` hostnames; attaching a custom domain removes it.

For a free static deployment without a token, upload the `dist/` folder directly in the Cloudflare dashboard (Workers & Pages → Create application → Upload your static files), or deploy to Cloudflare Pages with `npx wrangler pages deploy dist --project-name=jaipur-spa` for an indexable `*.pages.dev` URL.

Before launch, replace `https://www.example.com` in `astro.config.mjs`, `src/config/site.ts`, `public/sitemap.xml`, and `public/robots.txt` with the live domain.

## Performance notes

The public homepage uses no third-party runtime scripts or external font files. Use `ResponsiveImage.astro` for below-the-fold listings and explicitly set `eager=true` only for hero/primary images.
