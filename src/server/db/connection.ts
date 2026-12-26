import { describeDatabaseUrl } from "@/lib/database-url";

/*
 * Small on purpose: every serverless instance has its own pool, and a
 * transaction pooler (port 6543) shares a few connections among all of them.
 */
const POOL_SIZE = 3;
const CONNECTION_TIMEOUT_MS = 10_000;
const IDLE_TIMEOUT_MS = 10_000;

const SSL_PARAMETERS = [
  "ssl",
  "sslmode",
  "sslrootcert",
  "sslcert",
  "sslkey",
  "uselibpqcompat",
];

interface ConnectionOptions {
  connectionString: string;
  max: number;
  connectionTimeoutMillis: number;
  idleTimeoutMillis: number;
  ssl?: { ca?: string; rejectUnauthorized: boolean };
}

/**
 * Remote connections are encrypted and verified. Supabase signs its
 * certificates with its own authority, so `caCert` (from the dashboard) is
 * needed there. Verification is only off if the address says so itself.
 */
export function connectionOptions(
  connectionString: string,
  caCert?: string,
): ConnectionOptions {
  const pool = {
    connectionString,
    max: POOL_SIZE,
    connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
    idleTimeoutMillis: IDLE_TIMEOUT_MS,
  };

  if (describeDatabaseUrl(connectionString).isLocal) {
    return pool;
  }

  const url = new URL(connectionString);

  if (caCert) {
    // The driver lets these parameters replace the `ssl` option.
    for (const name of SSL_PARAMETERS) {
      url.searchParams.delete(name);
    }

    return {
      ...pool,
      connectionString: url.toString(),
      ssl: { ca: caCert, rejectUnauthorized: true },
    };
  }

  if (SSL_PARAMETERS.some((name) => url.searchParams.has(name))) {
    return pool;
  }

  return { ...pool, ssl: { rejectUnauthorized: true } };
}
