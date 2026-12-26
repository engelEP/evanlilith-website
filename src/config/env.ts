import "server-only";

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

export const env = {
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
