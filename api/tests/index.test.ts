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
});
