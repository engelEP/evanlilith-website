/** Applies every migration to an empty database and compares it with the schema. */
import { startLocalPostgres } from "./lib/local-postgres";
import { runPrisma } from "./lib/prisma-cli";

/** `migrate diff --exit-code` reports differences with this status. */
const DIFFERENT = 2;

async function main() {
  const postgres = await startLocalPostgres();

  try {
    const url = postgres.url();

    if (runPrisma(["migrate", "deploy"], url, { quiet: true }) !== 0) {
      throw new Error("The migrations do not apply to an empty database.");
    }

    const status = runPrisma(
      [
        "migrate",
        "diff",
        "--from-config-datasource",
        "--to-schema",
        "prisma/schema.prisma",
        "--exit-code",
      ],
      url,
    );

    if (status !== 0) {
      throw new Error(
        status === DIFFERENT
          ? "The migrations and schema.prisma differ. Create the missing migration with `pnpm db:migrate:dev`."
          : "The migrations could not be compared with schema.prisma.",
      );
    }
  } finally {
    await postgres.stop();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
