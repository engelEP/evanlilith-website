/*
 * Shared by `config/env.ts` and `next.config.ts`, so it has no imports: the
 * Next.js config cannot use the `@/` alias.
 */

/** Base address of the photos, without a trailing slash. */
export function parseStorageUrl(value: string): string {
  const url = URL.canParse(value) ? new URL(value) : undefined;

  if (
    !url ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "Invalid environment variable STORAGE_PUBLIC_URL: expected an https URL without query or credentials.",
    );
  }

  return `${url.origin}${url.pathname}`.replace(/\/+$/, "");
}

/** The only remote photos `next/image` may load: those under the base address. */
export function storageRemotePattern(value: string) {
  const url = new URL(parseStorageUrl(value));

  return {
    protocol: "https" as const,
    hostname: url.hostname,
    port: url.port,
    pathname: `${url.pathname.replace(/\/+$/, "")}/**`,
    search: "",
  };
}
