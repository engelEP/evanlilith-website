/**
 * Address for the Prisma CLI, which encrypts by default but accepts any
 * certificate. This makes it refuse a server it cannot verify.
 */
export function verifiedCliUrl(
  connectionString: string,
  caFile?: string,
): string {
  const url = new URL(connectionString);

  url.searchParams.set("sslmode", "require");
  url.searchParams.set("sslaccept", "strict");

  if (caFile) {
    url.searchParams.set("sslcert", caFile);
  }

  return url.toString();
}
