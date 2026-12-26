import type { Prisma } from "@/generated/prisma/client";

/* The numbers only have to be different, and the same everywhere. */
const LOCKS = { products: 7_301, categories: 7_302, site: 7_303 } as const;

/**
 * Makes writes that depend on the whole table wait for each other, such as the
 * next position or a free slug. Released when the transaction ends.
 */
export async function lock(
  tx: Prisma.TransactionClient,
  name: keyof typeof LOCKS,
): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(${LOCKS[name]})`;
}
