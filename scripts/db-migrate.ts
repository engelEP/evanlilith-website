/** `prisma migrate deploy` or `dev`, saying first which database it changes. */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describeDatabaseUrl } from "@/lib/database-url";
import { verifiedCliUrl } from "@/server/db/cli-url";

import { announceTarget, args, databaseUrl, run } from "./lib/command";
import { runPrisma } from "./lib/prisma-cli";

run(async () => {
  const [mode, ...rest] = args;

  if (mode !== "deploy" && mode !== "dev") {
    throw new Error("Expected deploy or dev.");
  }

  const url = databaseUrl();
  const { isLocal } = describeDatabaseUrl(url);

  // It may offer to reset the database, which deletes everything in it.
  if (mode === "dev" && !isLocal) {
    throw new Error(
      "Migrations are created on a local database only. Start one with `pnpm db:local`.",
    );
  }

  announceTarget(url);

  if (isLocal) {
    process.exitCode = runPrisma(["migrate", mode, ...rest], url);
    return;
  }

  // The CLI takes the certificate authority as a file.
  const folder = mkdtempSync(path.join(tmpdir(), "evanlilith-ca-"));
  const caFile = path.join(folder, "ca.pem");

  try {
    const caCert = process.env.DATABASE_CA_CERT?.trim();

    if (caCert) {
      writeFileSync(caFile, `${caCert}\n`);
    }

    process.exitCode = runPrisma(
      ["migrate", mode, ...rest],
      verifiedCliUrl(url, caCert ? caFile : undefined),
    );
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
