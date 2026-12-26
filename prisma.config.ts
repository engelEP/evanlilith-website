import { defineConfig } from "prisma/config";

import { loadEnvFiles } from "./scripts/lib/env-files";

// Prisma 7 does not read .env files by itself.
loadEnvFiles();

// No telemetry and no update notices. The CLI reads both after this file.
process.env.CHECKPOINT_DISABLE ??= "1";
process.env.PRISMA_HIDE_UPDATE_MESSAGE ??= "1";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // A direct (session) connection, for migrations. `generate` works without it.
  datasource: { url: process.env.DIRECT_URL?.trim() || undefined },
});
