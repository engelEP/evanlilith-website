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
  "CONTENT_SOURCE",
  "DATABASE_URL",
  "DATABASE_CA_CERT",
  "STORAGE_PUBLIC_URL",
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

  it("reads the content from the repository by default", async () => {
    vi.stubEnv("DATABASE_URL", "not used");

    const env = await loadEnv();

    expect(env.contentSource).toBe("static");
    expect(env.databaseUrl).toBeUndefined();
  });

  it("reads a database source and its photo address", async () => {
    vi.stubEnv("CONTENT_SOURCE", "database");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:6543/site");
    vi.stubEnv("STORAGE_PUBLIC_URL", "https://cdn.example.com/photos/");

    const env = await loadEnv();

    expect(env.databaseUrl).toContain("localhost:6543");
    expect(env.storagePublicUrl).toBe("https://cdn.example.com/photos");
  });

  it("requires DATABASE_URL with a database source", async () => {
    vi.stubEnv("CONTENT_SOURCE", "database");

    await expect(loadEnv()).rejects.toThrow("DATABASE_URL");
  });

  it("never repeats a connection string in an error", async () => {
    vi.stubEnv("CONTENT_SOURCE", "database");
    vi.stubEnv("DATABASE_URL", "mysql://user:hunter2@host/site");

    await expect(loadEnv()).rejects.toThrow("DATABASE_URL");
    await expect(loadEnv()).rejects.not.toThrow("hunter2");
  });

  it.each([
    ["CONTENT_SOURCE", "cms"],
    ["STORAGE_PUBLIC_URL", "http://cdn.example.com"],
  ])("rejects an invalid %s", async (name, value) => {
    vi.stubEnv(name, value);

    await expect(loadEnv()).rejects.toThrow(name);
  });
});
