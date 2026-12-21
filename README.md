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

The local API runs at `http://localhost:8787`. Its ignored `api/.dev.vars` file should contain the pooled Neon `DATABASE_URL` for the development branch and a comma-separated `PUBLIC_APP_ORIGIN` allowlist for the public site and admin UI. Do not commit this file or expose the connection string in browser code. Set the production allowlist as a Worker variable before deploying.

Health and public database endpoints are available at `/v1/health`, `/v1/services`, and `/v1/profiles`. Administrative endpoints require Cloudflare Access and return `401` without an authenticated admin identity.

The migration `api/migrations/001_init.sql` has been applied to the Neon `dev` branch. Test changes there before applying migrations to production.

## Admin setup

The admin app runs on `http://localhost:5173`:

```bash
Set-Location admin
npm install
Copy-Item .env.example .env.local
npm run dev
```

The admin frontend calls the API using `VITE_API_URL`. Profile create/edit, verification fields, status filters, publish, unpublish, archive, and restore actions are connected to the protected API. Local profile changes require a valid Cloudflare Access session; configure the Access application and seed an authorized admin before using privileged operations.

1. Configure a Cloudflare Access application for the admin hostname.
2. Set `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUDIENCE` in the Worker environment.
3. Seed the first SUPER_ADMIN row in `admin_users` with the Cloudflare subject and verified email.
4. Build the React admin app from `admin/` and set `VITE_API_URL` to the API origin.

## R2 image setup

Create an R2 bucket, configure a custom media domain, and set the R2 account, access key, secret key, bucket name, and media domain in Worker secrets/variables. The API validates JPEG, PNG, and WebP uploads up to 15 MB and stores metadata in PostgreSQL only.

## Performance notes

The public homepage uses no third-party runtime scripts or external font files. Use `ResponsiveImage.astro` for below-the-fold listings and explicitly set `eager=true` only for the hero image. Cloudflare `_headers` applies immutable caching to `_astro` assets and CDN caching to discovery files.
