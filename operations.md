# Operations

## Deploy environments

Use separate Neon databases, R2 buckets, Cloudflare Workers, domains, and secrets for development and production.

- Public: `www.example.com`
- Admin: `admin.example.com`
- API: `api.example.com`
- Media: `media.example.com`

Replace placeholders with verified domains before deployment. Preserve all existing GoDaddy DNS/email records when moving DNS management to Cloudflare.

## Database migrations

Apply `api/migrations/001_init.sql` to development and production Neon databases.

Before applying future migrations:

1. Take a Neon branch or backup.
2. Apply and validate in development.
3. Apply during a low-risk maintenance window.
4. Run health and smoke checks.

## Backup and recovery

- Enable Neon point-in-time recovery and scheduled backups.
- Export critical configuration and audit-log records according to the chosen retention policy.
- Test a database restore in a Neon branch quarterly.
- Export R2 object inventory and enable appropriate lifecycle/versioning settings.
- Keep Cloudflare Access and DNS configuration in a documented, access-controlled runbook.

## Monitoring

Monitor:

- `GET https://api.example.com/v1/health`
- Public homepage and representative detail routes.
- Worker error rates and response latency.
- Neon connection and storage usage.
- R2 usage and upload failures.

Free-tier limits should be documented and an upgraded plan should be recommended before business-critical launch.
