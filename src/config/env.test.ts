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
  "USE_STATIC_CONTENT",
  "DATABASE_URL",
  "DATABASE_CA_CERT",
  "STORAGE_PUBLIC_URL",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "ADMIN_USER_ID",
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
    ["USE_STATIC_CONTENT", "yes"],
  ])("rejects an invalid %s", async (name, value) => {
    vi.stubEnv(name, value);

    await expect(loadEnv()).rejects.toThrow(name);
  });

  it("has no database by default", async () => {
    expect((await loadEnv()).databaseUrl).toBeUndefined();
  });

  it("reads the database and its photo address", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:6543/site");
    vi.stubEnv("STORAGE_PUBLIC_URL", "https://cdn.example.com/photos/");

    const env = await loadEnv();

    expect(env.databaseUrl).toContain("localhost:6543");
    expect(env.storagePublicUrl).toBe("https://cdn.example.com/photos");
  });

  it("ignores the database and the admin API with USE_STATIC_CONTENT", async () => {
    vi.stubEnv("USE_STATIC_CONTENT", "true");
    vi.stubEnv("DATABASE_URL", "not even valid");
    vi.stubEnv("ADMIN_USER_ID", "not even valid");

    const env = await loadEnv();

    expect(env.databaseUrl).toBeUndefined();
    expect(env.cms).toBeUndefined();
  });

  it("uses the database with USE_STATIC_CONTENT off", async () => {
    vi.stubEnv("USE_STATIC_CONTENT", "false");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:6543/site");

    expect((await loadEnv()).databaseUrl).toContain("localhost:6543");
  });

  it("never repeats a connection string in an error", async () => {
    vi.stubEnv("DATABASE_URL", "mysql://user:hunter2@host/site");

    await expect(loadEnv()).rejects.toThrow("DATABASE_URL");
    await expect(loadEnv()).rejects.not.toThrow("hunter2");
  });

  it.each([["STORAGE_PUBLIC_URL", "http://cdn.example.com"]])(
    "rejects an invalid %s",
    async (name, value) => {
      vi.stubEnv(name, value);

      await expect(loadEnv()).rejects.toThrow(name);
    },
  );

  describe("admin API", () => {
    const CMS = {
      DATABASE_URL: "postgresql://user:pass@localhost:6543/site",
      SUPABASE_URL: "https://ref.supabase.co/",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_abc",
      SUPABASE_SECRET_KEY: "sb_secret_abc",
      STORAGE_PUBLIC_URL: "https://ref.supabase.co/photos",
      ADMIN_USER_ID: "123e4567-e89b-42d3-a456-426614174000",
    };

    function stub(values: Partial<typeof CMS>) {
      for (const [name, value] of Object.entries({ ...CMS, ...values })) {
        vi.stubEnv(name, value);
      }
    }

    it("is on with all its variables", async () => {
      stub({});

      expect((await loadEnv()).cms).toEqual({
        supabaseUrl: "https://ref.supabase.co",
        supabasePublishableKey: CMS.SUPABASE_PUBLISHABLE_KEY,
        supabaseSecretKey: CMS.SUPABASE_SECRET_KEY,
        adminUserId: CMS.ADMIN_USER_ID,
      });
    });

    it("is off without them, or without a database", async () => {
      stub({ SUPABASE_PUBLISHABLE_KEY: "", ADMIN_USER_ID: "" });
      expect((await loadEnv()).cms).toBeUndefined();

      vi.resetModules();
      stub({ DATABASE_URL: "", ADMIN_USER_ID: "" });
      expect((await loadEnv()).cms).toBeUndefined();
    });

    it.each([
      ["half configured", { ADMIN_USER_ID: "" }],
      ["without a project", { SUPABASE_URL: "" }],
      ["without access to the bucket", { SUPABASE_SECRET_KEY: "" }],
      ["without the address of the photos", { STORAGE_PUBLIC_URL: "" }],
      ["with plain HTTP", { SUPABASE_URL: "http://ref.supabase.co" }],
      ["with another id", { ADMIN_USER_ID: "admin" }],
      [
        "with a secret key as the public one",
        { SUPABASE_PUBLISHABLE_KEY: "sb_secret_hunter2" },
      ],
    ])("refuses to start %s", async (_case, values) => {
      stub(values);

      await expect(loadEnv()).rejects.toThrow(/ADMIN|SUPABASE/);
      await expect(loadEnv()).rejects.not.toThrow("hunter2");
    });
  });
});
