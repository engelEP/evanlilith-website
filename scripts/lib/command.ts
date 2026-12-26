/** What the commands that touch a database or the photos have in common. */
import {
  describeDatabaseUrl,
  isDatabaseUrl,
  redactError,
} from "@/lib/database-url";
import { createPrismaClient } from "@/server/db/create-client";
import { localStorage } from "@/server/storage/local-storage";
import type { PhotoStorage } from "@/server/storage/photo-storage";
import { supabaseStorage } from "@/server/storage/supabase-storage";

import { assertConfirmed, CONFIRM_FLAG } from "./confirm";
import { loadEnvFiles } from "./env-files";

loadEnvFiles();

const read = (name: string) => process.env[name]?.trim() || undefined;

/** Arguments that are not flags. */
export const args = process.argv.slice(2).filter((arg) => arg !== CONFIRM_FLAG);

/** `DIRECT_URL`: commands need a session, not a transaction pooler. */
export function databaseUrl(): string {
  const value = read("DIRECT_URL");

  if (!value) {
    throw new Error("Set DIRECT_URL, for example in .env.local.");
  }

  if (!isDatabaseUrl(value)) {
    throw new Error(
      "Invalid environment variable DIRECT_URL: expected a postgresql:// connection string.",
    );
  }

  return value;
}

/** Prints what a command works on, and asks for `--yes` when it is remote. */
export function announceTarget(url: string, storage?: PhotoStorage): void {
  const { host, database, isLocal } = describeDatabaseUrl(url);

  console.log(`Database "${database}" at ${host}`);

  if (storage) {
    console.log(`Photos in ${storage.description}`);
  }

  assertConfirmed(isLocal && storage?.isLocal !== false, process.argv);
}

/** The bucket when its variables are set, otherwise `public/images`. */
export function photoStorage(): PhotoStorage {
  const url = read("SUPABASE_URL");
  const key = read("SUPABASE_SECRET_KEY");

  if (url && key) {
    return supabaseStorage(url, key);
  }

  if (url || key) {
    throw new Error("Set both SUPABASE_URL and SUPABASE_SECRET_KEY, or none.");
  }

  return localStorage("public/images");
}

export function connect(url: string) {
  return createPrismaClient(url, read("DATABASE_CA_CERT"));
}

/** Runs a command and reports its failure without credentials. */
export function run(command: () => Promise<void>): void {
  command().catch((error: unknown) => {
    const url = read("DIRECT_URL") ?? "";

    console.error(redactError(error, url));
    process.exitCode = 1;
  });
}
