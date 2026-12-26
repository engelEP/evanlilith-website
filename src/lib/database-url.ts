/** Helpers for connection strings that never expose their credentials. */
import { isLocalHost } from "@/lib/local-host";

export function isDatabaseUrl(value: string): boolean {
  return (
    URL.canParse(value) &&
    ["postgres:", "postgresql:"].includes(new URL(value).protocol)
  );
}

export function describeDatabaseUrl(connectionString: string) {
  const url = new URL(connectionString);
  // The driver lets a `host` parameter override the host of the address.
  const host = url.searchParams.get("host") ?? url.hostname;

  return {
    host: url.port ? `${host}:${url.port}` : host,
    database: decodeURIComponent(url.pathname.slice(1)) || "(default)",
    isLocal: isLocalHost(host),
  };
}

/** The message of an error, without the connection string or its password. */
export function redactError(error: unknown, connectionString: string): string {
  const code =
    error instanceof Error && "code" in error ? `[${String(error.code)}] ` : "";
  let message = error instanceof Error ? error.message : String(error);

  message = message.replace(/postgres(ql)?:\/\/\S+/g, "[connection string]");

  if (URL.canParse(connectionString)) {
    const { password } = new URL(connectionString);

    for (const secret of [password, decodeURIComponent(password)]) {
      if (secret !== "") {
        message = message.replaceAll(secret, "[password]");
      }
    }
  }

  return `${code}${message.trim()}`;
}
