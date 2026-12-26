import "server-only";

import { PHASE_PRODUCTION_BUILD } from "next/constants";

import { CONTENT_SOURCES, type ContentSource } from "@/constants";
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

function readContentSource(): ContentSource {
  const value = read("CONTENT_SOURCE") ?? CONTENT_SOURCES.static;
  const source = Object.values(CONTENT_SOURCES).find((item) => item === value);

  if (source === undefined) {
    throw new Error(
      "Invalid environment variable CONTENT_SOURCE: expected static or database.",
    );
  }

  return source;
}

/** Whether a build may use the content of the repository without a database. */
function readContentFallback(): boolean {
  return (
    readValid(
      "CONTENT_FALLBACK",
      (value) => value === CONTENT_SOURCES.static,
      "static, or nothing",
    ) !== undefined
  );
}

/* The message never holds the value: it has a password. */
function readDatabaseUrl(source: ContentSource): string | undefined {
  if (source === CONTENT_SOURCES.static) {
    return undefined;
  }

  const value = readValid(
    "DATABASE_URL",
    isDatabaseUrl,
    "a postgresql:// connection string",
  );

  if (value === undefined) {
    throw new Error(
      "Missing environment variable DATABASE_URL: it is required when CONTENT_SOURCE is database.",
    );
  }

  return value;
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
 * alone does not turn it on: the content commands use it too.
 */
function readCms(source: ContentSource): CmsSettings | undefined {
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

  // Edits would have no visible effect on the content of the repository.
  if (source !== CONTENT_SOURCES.database) {
    return undefined;
  }

  return {
    supabaseUrl: new URL(supabaseUrl).origin,
    supabasePublishableKey,
    supabaseSecretKey,
    adminUserId,
  };
}

const contentSource = readContentSource();
const storagePublicUrl = read("STORAGE_PUBLIC_URL");

export const env = {
  contentSource,
  contentFallback: readContentFallback(),
  isBuild: read("NEXT_PHASE") === PHASE_PRODUCTION_BUILD,
  databaseUrl: readDatabaseUrl(contentSource),
  databaseCaCert: read("DATABASE_CA_CERT"),
  storagePublicUrl: storagePublicUrl && parseStorageUrl(storagePublicUrl),
  // Written literally: `next.config.ts` inlines it at build time.
  contentCacheVersion: process.env.CONTENT_CACHE_VERSION ?? "",
  cms: readCms(contentSource),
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
