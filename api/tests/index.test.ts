import { describe, expect, it } from "vitest";
import app from "../src/index";

describe("Jaipur Spa API", () => {
  it("returns API status", async () => {
    const response = await app.request("http://api.test/", undefined, {
      DATABASE_URL: "",
      PUBLIC_APP_ORIGIN: "https://www.example.com",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      name: "Jaipur Spa API",
      status: "ok",
    });
  });

  it("returns health data", async () => {
    const response = await app.request("http://api.test/v1/health", undefined, {
      DATABASE_URL: "",
      PUBLIC_APP_ORIGIN: "https://www.example.com",
    });

    expect(response.status).toBe(200);
    const body = await response.json() as { status: string; timestamp: string };
    expect(body.status).toBe("ok");
    expect(body.timestamp).toBeTruthy();
  });

  it("protects profile management endpoints when Access credentials are absent", async () => {
    const env = {
      DATABASE_URL: "",
      PUBLIC_APP_ORIGIN: "https://www.example.com",
    };
    const profileId = "00000000-0000-4000-8000-000000000001";
    const requests: Array<[string, RequestInit?]> = [
      ["/v1/admin/profiles"],
      ["/v1/admin/images?profileId=00000000-0000-4000-8000-000000000001"],
      ["/v1/admin/images/upload", { method: "POST" }],
      ["/v1/admin/images/00000000-0000-4000-8000-000000000001/content"],
      ["/v1/admin/profiles", { method: "POST", body: "{}" }],
      [`/v1/admin/profiles/${profileId}`, { method: "PATCH", body: "{}" }],
      [`/v1/admin/profiles/${profileId}/publish`, { method: "POST" }],
      [`/v1/admin/profiles/${profileId}/unpublish`, { method: "POST" }],
      [`/v1/admin/profiles/${profileId}/archive`, { method: "POST" }],
      [`/v1/admin/profiles/${profileId}/restore`, { method: "POST" }],
    ];

    for (const [path, init] of requests) {
      const response = await app.request(`http://api.test${path}`, init, env);
      expect(response.status, path).toBe(401);
    }
  });

  it("allows configured local admin and public origins through CORS", async () => {
    const response = await app.request(
      "http://api.test/v1/admin/profiles",
      {
        method: "OPTIONS",
        headers: {
          Origin: "http://localhost:5173",
          "Access-Control-Request-Method": "GET",
        },
      },
      {
        DATABASE_URL: "",
        PUBLIC_APP_ORIGIN: "http://localhost:4321, http://localhost:5173",
      },
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:5173");
    expect(response.headers.get("Access-Control-Allow-Credentials")).toBe("true");
  });

  it("allows opt-in admin access only on localhost during local development", async () => {
    const localResponse = await app.request(
      "http://localhost:8787/v1/admin/images/upload",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" },
      { DATABASE_URL: "", LOCAL_DEV_AUTH: "true" },
    );
    expect(localResponse.status).toBe(503);
    await expect(localResponse.json()).resolves.toEqual({ error: "R2 bucket binding is not configured" });

    const remoteResponse = await app.request(
      "https://api.example.com/v1/admin/images/upload",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" },
      { DATABASE_URL: "", LOCAL_DEV_AUTH: "true" },
    );
    expect(remoteResponse.status).toBe(401);
  });

  it("rejects image uploads whose bytes do not match their declared image type", async () => {
    const form = new FormData();
    form.set("profileId", "00000000-0000-4000-8000-000000000001");
    form.set("file", new Blob(["not an image"], { type: "image/png" }), "invalid.png");
    const response = await app.request(
      "http://localhost:8787/v1/admin/images/upload",
      { method: "POST", body: form },
      {
        DATABASE_URL: "",
        LOCAL_DEV_AUTH: "true",
        R2_BUCKET: {} as R2Bucket,
      },
    );
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "The file contents do not match a supported image format",
    });
  });

  it("does not enable draft media previews on non-local hosts", async () => {
    const response = await app.request(
      "https://api.example.com/v1/media/not-a-profile/image.jpg",
      undefined,
      { DATABASE_URL: "", LOCAL_DEV_AUTH: "true" },
    );
    expect(response.status).toBe(404);
  });
});
