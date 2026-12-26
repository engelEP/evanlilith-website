import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { connectionOptions } from "@/server/db/connection";

export function createPrismaClient(
  connectionString: string,
  caCert?: string,
): PrismaClient {
  return new PrismaClient({
    adapter: new PrismaPg(connectionOptions(connectionString, caCert)),
  });
}
