import "server-only";

import { env } from "@/config/env";
import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "@/server/db/create-client";

declare global {
  // Survives the module reloads of `next dev`, which would open new pools.
  var prismaClient: PrismaClient | undefined;
}

/** Created on first use, and never while the content comes from the repository. */
export function getDb(): PrismaClient {
  if (env.databaseUrl === undefined) {
    throw new Error(
      "The database is not in use: DATABASE_URL is not set, or USE_STATIC_CONTENT is on.",
    );
  }

  globalThis.prismaClient ??= createPrismaClient(
    env.databaseUrl,
    env.databaseCaCert,
  );

  return globalThis.prismaClient;
}
