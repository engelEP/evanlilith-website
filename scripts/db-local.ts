/** A local database that keeps its data in .local-db, until Ctrl+C. */
import { startLocalPostgres } from "./lib/local-postgres";

const PORT = 54329;

async function main() {
  const postgres = await startLocalPostgres({
    dataDir: ".local-db",
    port: PORT,
  });

  console.log(
    [
      "Local database ready. Press Ctrl+C to stop it. In .env.local:",
      `DATABASE_URL=${postgres.url()}`,
      `DIRECT_URL=${postgres.url()}`,
    ].join("\n"),
  );

  // Closing the terminal. The library handles Ctrl+C by itself.
  process.once("SIGHUP", () => {
    void postgres.stop().finally(() => process.exit());
  });

  setInterval(() => undefined, 60_000);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
