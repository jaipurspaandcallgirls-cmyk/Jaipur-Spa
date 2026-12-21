import { Hono } from "hono";
import type { Bindings } from "../db";
import { createDatabase } from "../db";
import { publicRepository } from "../repositories/publicRepository";

export const publicRoutes = new Hono<{ Bindings: Bindings }>();

publicRoutes.get("/health", (c) =>
  c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  }),
);

publicRoutes.get("/services", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const services = await publicRepository(sql).listPublishedServices();
  c.header("Cache-Control", "public, max-age=60, s-maxage=300");
  return c.json({ data: services });
});

publicRoutes.get("/profiles", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const profiles = await publicRepository(sql).listPublishedProfiles();
  c.header("Cache-Control", "public, max-age=60, s-maxage=300");
  return c.json({ data: profiles });
});

publicRoutes.get("/profiles/:slug", async (c) => {
  const sql = createDatabase(c.env.DATABASE_URL);
  const profile = await publicRepository(sql).getPublishedProfile(c.req.param("slug"));
  if (!profile) return c.json({ error: "Profile not found" }, 404);
  c.header("Cache-Control", "public, max-age=60, s-maxage=300");
  return c.json({ data: profile });
});
