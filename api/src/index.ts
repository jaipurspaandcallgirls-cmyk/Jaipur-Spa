import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Bindings } from "./db";
import { publicRoutes } from "./routes/public";
import { adminRoutes } from "./routes/admin";
import { imageRoutes } from "./routes/images";
import { mediaRoutes } from "./routes/media";

const app = new Hono<{ Bindings: Bindings }>();

app.onError((error, c) => {
  console.error(error);
  return c.json({ error: "An unexpected error occurred" }, 500);
});

app.use(
  "*",
  cors({
    origin: (origin, c) => {
      const allowedOrigins = c.env.PUBLIC_APP_ORIGIN?.split(",").map((value: string) => value.trim()) ?? [];
      return allowedOrigins.includes(origin) ? origin : "";
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

app.get("/", (c) => c.json({ name: "Jaipur Spa API", status: "ok" }));
app.route("/v1", publicRoutes);
app.route("/v1/admin", adminRoutes);
app.route("/v1/admin/images", imageRoutes);
app.route("/v1/media", mediaRoutes);

export default app;
