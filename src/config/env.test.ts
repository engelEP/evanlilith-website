import { beforeEach, describe, expect, it, vi } from "vitest";

// Next.js resolves this marker itself; outside of it, importing it throws.
vi.mock("server-only", () => ({}));

const VARIABLES = [
  "SITE_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
  "WHATSAPP_NUMBER",
  "CONTACT_EMAIL",
  "INSTAGRAM_URL",
  "FACEBOOK_URL",
  "TIKTOK_URL",
];

async function loadEnv() {
  const { env } = await import("@/config/env");

  return env;
}

describe("env", () => {
  beforeEach(() => {
    vi.resetModules();

    for (const name of VARIABLES) {
      vi.stubEnv(name, "");
    }
  });

  it("treats empty values as unset", async () => {
    const env = await loadEnv();

    expect(env.siteUrl).toBe("http://localhost:3000");
    expect(env.whatsappNumber).toBeUndefined();
  });

  it("uses the Vercel domain unless SITE_URL is set", async () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "site.example.com");
    expect((await loadEnv()).siteUrl).toBe("https://site.example.com");

    vi.resetModules();
    vi.stubEnv("SITE_URL", "https://example.com/");
    expect((await loadEnv()).siteUrl).toBe("https://example.com");
  });

  it.each([
    ["SITE_URL", "example.com"],
    ["WHATSAPP_NUMBER", "+1 000"],
    ["CONTACT_EMAIL", "hello"],
    ["INSTAGRAM_URL", "http://example.com"],
  ])("rejects an invalid %s", async (name, value) => {
    vi.stubEnv(name, value);

    await expect(loadEnv()).rejects.toThrow(name);
  });
});
