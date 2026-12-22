# Jaipur Spa

Public Astro website for a premium Jaipur spa and lawful adult-service enquiry brand.

## Current status

The public site, admin UI, Hono API, and initial Neon schema are implemented. The schema is applied to the Neon `dev` branch; production is unchanged. Contact information is centrally configured in `src/config/site.ts`.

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

## Contact configuration

Update `src/config/site.ts`:

- `whatsappNumber`: country-code digits only, for example `919876543210`
- `telegramLink`: the complete verified Telegram URL
- `email`: verified public email

Do not add placeholder or invented contact information.

## API and database

The Cloudflare Worker API is isolated in `api/`.

```bash
Set-Location api
npm install --legacy-peer-deps
npm test
npm run typecheck
npm run dev
```

The local API runs at `http://localhost:8787`. Its ignored `api/.dev.vars` file should contain the pooled Neon `DATABASE_URL` for the development branch and a comma-separated `PUBLIC_APP_ORIGIN` allowlist for the public site and admin UI. Set `LOCAL_DEV_AUTH=true` in this local-only file to enable localhost admin testing without Cloudflare Access. The API accepts this flag only when the request host is `localhost`, `127.0.0.1`, or `::1`; the deployed Worker defaults to `false` and continues to require Cloudflare Access. Do not commit this file or expose the connection string in browser code. Set the production allowlist as a Worker variable before deploying.

Health and public database endpoints are available at `/v1/health`, `/v1/services`, and `/v1/profiles`. Administrative endpoints require Cloudflare Access and return `401` without an authenticated admin identity, except when the localhost-only development flag is enabled.

The migration `api/migrations/001_init.sql` has been applied to the Neon `dev` branch. Test changes there before applying migrations to production.

## Admin setup

The admin app runs on `http://localhost:5173`:

```bash
Set-Location admin
npm install
Copy-Item .env.example .env.local
npm run dev
```

The admin frontend calls the API using `VITE_API_URL`. Profile create/edit, verification fields, status filters, publish, unpublish, archive, restore, and image uploads are connected to the protected API. Local image objects are stored in Wrangler's local R2 simulation under ignored `.wrangler` state; profile and image metadata use the configured Neon development database. Local objects are not copied to the remote R2 bucket automatically, so upload them again after remote R2 is enabled.

1. Configure a Cloudflare Access application for the admin hostname.
2. Set `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUDIENCE` in the Worker environment.
3. Seed the first SUPER_ADMIN row in `admin_users` with the Cloudflare subject and verified email.
4. Build the React admin app from `admin/` and set `VITE_API_URL` to the API origin.

## R2 image setup

The API uses the `R2_BUCKET` Worker binding for uploads and delivery. Wrangler simulates this binding locally without an R2 subscription; the bucket configured in `api/wrangler.toml` is remote only when deployed. Keep the bucket private. The API serves images for published profiles and restricts draft image previews to local development or the authenticated admin API. JPEG, PNG, and WebP uploads are limited to 15 MB.

## Site content (sample)

Professional spa and wellness content lives in `src/data/`:

- `src/data/services.ts` — 6 treatments with durations, **indicative** INR pricing, benefits, what to expect, and preparation notes.
- `src/data/team.ts` — illustrative sample therapist profiles for the six local model folders (name, role, experience, languages, specialties, treatments offered). **Replace with verified staff details and documented photo consent before launch.**
- `src/data/faq.ts` — booking, pricing, hygiene, suitability, and cancellation FAQs.

All prices, names, experience, and languages are sample placeholder content and must be reviewed and confirmed by the business before publishing.

## Local images (no R2 required)

The public website currently serves all model and gallery photographs from local static files in `public/images/`:

- `public/images/models/model-1/` … `model-6/` — individual model galleries (27 unique photos)
- `public/images/gallery/` — general gallery (32 photos)

Source photos are in `D:\Himmat\images` (copied with sequential names and deduplicated; the original filenames are recorded in `src/data/localImages.ts`). The catalogue of models, photo paths, and dimensions lives in `src/data/localImages.ts`; edit titles, descriptions, or image entries there. Image URL resolution is controlled by `src/config/media.ts` (`mode: "local"`).

Because these are static assets under `public/`, `npm run build` copies them into `dist/images/`, and Cloudflare Workers Static Assets (`public-worker/wrangler.toml`) serves them directly. On your hosting platform, upload the `dist/` output (or the `public/images/` folder alongside the built site) — no R2 bucket, payment method, or Worker media route is needed for the public galleries. `public/_headers` caches `/images/*`.

**Still R2-dependent:** the admin UI's image upload/preview endpoints (`/v1/admin/images/upload`, `/v1/admin/images/:id/content`) and public media route (`/v1/media/:profileId/:filename`) require the `R2_BUCKET` binding. Those flows remain unavailable until R2 is enabled; they are separate from the static public galleries above.

To move to R2 later: upload the photos to the bucket, replace `src` values in `src/data/localImages.ts` with the media URLs returned by the API, and set `mode: "remote"` plus `remoteBaseUrl` in `src/config/media.ts`.

## Performance notes

The public homepage uses no third-party runtime scripts or external font files. Use `ResponsiveImage.astro` for below-the-fold listings and explicitly set `eager=true` only for the hero image. Cloudflare `_headers` applies immutable caching to `_astro` assets and CDN caching to discovery files.
