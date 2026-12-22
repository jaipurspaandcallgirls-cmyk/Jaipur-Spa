import { createRemoteJWKSet, jwtVerify } from "jose";
import type { MiddlewareHandler } from "hono";
import type { Bindings } from "./db";
import { createDatabase } from "./db";

export interface AuthIdentity {
  subject: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN";
  id: string | null;
}

export function isLocalDevelopmentRequest(requestUrl: string, enabled?: string): boolean {
  if (enabled !== "true") return false;
  const hostname = new URL(requestUrl).hostname;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

export function requireAdmin(requiredRole?: "SUPER_ADMIN"): MiddlewareHandler<{ Bindings: Bindings; Variables: { identity: AuthIdentity } }> {
  return async (c, next) => {
    if (isLocalDevelopmentRequest(c.req.url, c.env.LOCAL_DEV_AUTH)) {
      c.set("identity", {
        subject: "local-development",
        email: "local-admin@localhost",
        role: "SUPER_ADMIN",
        id: null,
      });
      await next();
      return;
    }

    const token = c.req.header("CF-Access-Jwt-Assertion");
    const teamDomain = c.env.CF_ACCESS_TEAM_DOMAIN;
    const audience = c.env.CF_ACCESS_AUDIENCE;

    if (!token || !teamDomain || !audience) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    try {
      const jwks = createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`));
      const { payload } = await jwtVerify(token, jwks, { audience });
      const subject = String(payload.sub || "");
      const email = String(payload.email || "");
      if (!subject || !email) return c.json({ error: "Unauthorized" }, 401);

      const sql = createDatabase(c.env.DATABASE_URL);
      const users = await sql`
        SELECT id, role, disabled_at
        FROM admin_users
        WHERE cloudflare_subject = ${subject}
          AND email = ${email}
        LIMIT 1
      `;
      const user = users[0];
      if (!user || user.disabled_at) return c.json({ error: "Forbidden" }, 403);
      if (requiredRole === "SUPER_ADMIN" && user.role !== "SUPER_ADMIN") {
        return c.json({ error: "Forbidden" }, 403);
      }

      c.set("identity", {
        subject,
        email,
        role: user.role as AuthIdentity["role"],
        id: String(user.id),
      });
      await next();
    } catch (error) {
      console.error("Admin JWT verification failed", error);
      return c.json({ error: "Unauthorized" }, 401);
    }
  };
}
