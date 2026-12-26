import "server-only";

import { PHASE_PRODUCTION_BUILD } from "next/constants";

import { isDatabaseUrl } from "@/lib/database-url";
import { isLocalHost } from "@/lib/local-host";
import { parseStorageUrl } from "@/lib/storage-url";

const LOCAL_SITE_URL = "http://localhost:3000";

/** Returns the trimmed value, treating an empty string as unset. */
function read(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

function readValid(
  name: string,
  isValid: (value: string) => boolean,
  expected: string,
): string | undefined {
  const value = read(name);

  if (value !== undefined && !isValid(value)) {
    throw new Error(
      `Invalid environment variable ${name}: expected ${expected}.`,
    );
  }

  return value;
}

function hasProtocol(value: string, protocols: readonly string[]): boolean {
  return URL.canParse(value) && protocols.includes(new URL(value).protocol);
}

function readProfileUrl(name: string): string | undefined {
  return readValid(
    name,
    (value) => hasProtocol(value, ["https:"]),
    "an https URL",
  );
}

function readSiteUrl(): string {
  const explicit = readValid(
    "SITE_URL",
    (value) => hasProtocol(value, ["http:", "https:"]),
    "an absolute http(s) URL",
  );
  // Vercel provides this host name without a protocol.
  const vercelHost = read("VERCEL_PROJECT_PRODUCTION_URL");
  const url =
    explicit ?? (vercelHost ? `https://${vercelHost}` : LOCAL_SITE_URL);

  return new URL(url).origin;
}

/** Whether to show the content of the repository, whatever else is set. */
function readUseStaticContent(): boolean {
  const value = readValid(
    "USE_STATIC_CONTENT",
    (text) => text === "true" || text === "false",
    "true or false",
  );

  return value === "true";
}

/**
 * With a value, the content comes from the database. Without one, from the
 * repository. The message never holds the value: it has a password.
 */
function readDatabaseUrl(): string | undefined {
  if (readUseStaticContent()) {
    return undefined;
  }

  return readValid(
    "DATABASE_URL",
    isDatabaseUrl,
    "a postgresql:// connection string",
  );
}

export interface CmsSettings {
  /** Origin of the Supabase project, without a trailing slash. */
  supabaseUrl: string;
  supabasePublishableKey: string;
  /** Full access to the project. Never leaves the server. */
  supabaseSecretKey: string;
  /** The only user the admin API lets through. */
  adminUserId: string;
}

/**
 * Settings of the admin API, or nothing when it is not in use. SUPABASE_URL
 * alone does not turn it on: the content commands use it too. Neither does
 * anything without a database: edits would have no visible effect.
 */
function readCms(databaseUrl: string | undefined): CmsSettings | undefined {
  if (!databaseUrl) {
    return undefined;
  }

  const adminUserId = readValid(
    "ADMIN_USER_ID",
    (value) =>
      /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/.test(value),
    "a user id (UUID, in lower case)",
  );
  // Served to anybody, so a secret key here must stop the build.
  const supabasePublishableKey = readValid(
    "SUPABASE_PUBLISHABLE_KEY",
    (value) => /^sb_publishable_[\w-]+$/.test(value),
    "a publishable key (sb_publishable_…)",
  );

  if (!adminUserId && !supabasePublishableKey) {
    return undefined;
  }

  const supabaseUrl = readValid(
    "SUPABASE_URL",
    (value) =>
      hasProtocol(value, ["https:"]) ||
      (hasProtocol(value, ["http:"]) && isLocalHost(new URL(value).hostname)),
    "the https URL of the project",
  );

  const supabaseSecretKey = readValid(
    "SUPABASE_SECRET_KEY",
    (value) => /^sb_secret_[\w-]+$/.test(value),
    "a secret key (sb_secret_…)",
  );

  if (
    !adminUserId ||
    !supabasePublishableKey ||
    !supabaseUrl ||
    !supabaseSecretKey ||
    !read("STORAGE_PUBLIC_URL")
  ) {
    throw new Error(
      "The admin API needs ADMIN_USER_ID, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, SUPABASE_SECRET_KEY and STORAGE_PUBLIC_URL: set them all, or leave out the first two.",
    );
  }

  return {
    supabaseUrl: new URL(supabaseUrl).origin,
    supabasePublishableKey,
    supabaseSecretKey,
    adminUserId,
  };
}

const databaseUrl = readDatabaseUrl();
const storagePublicUrl = read("STORAGE_PUBLIC_URL");

export const env = {
  isBuild: read("NEXT_PHASE") === PHASE_PRODUCTION_BUILD,
  databaseUrl,
  databaseCaCert: read("DATABASE_CA_CERT"),
  storagePublicUrl: storagePublicUrl && parseStorageUrl(storagePublicUrl),
  // Written literally: `next.config.ts` inlines it at build time.
  contentCacheVersion: process.env.CONTENT_CACHE_VERSION ?? "",
  cms: readCms(databaseUrl),
  siteUrl: readSiteUrl(),
  whatsappNumber: readValid(
    "WHATSAPP_NUMBER",
    (value) => /^\d{8,15}$/.test(value),
    "8 to 15 digits, including the country code",
  ),
  contactEmail: readValid(
    "CONTACT_EMAIL",
    (value) => /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value),
    "an email address",
  ),
  instagramUrl: readProfileUrl("INSTAGRAM_URL"),
  facebookUrl: readProfileUrl("FACEBOOK_URL"),
  tiktokUrl: readProfileUrl("TIKTOK_URL"),
} as const;
