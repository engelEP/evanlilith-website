import { existsSync } from "node:fs";

/** Like Next.js: variables already set win, then .env.local, then .env. */
export function loadEnvFiles(): void {
  for (const file of [".env.local", ".env"]) {
    if (existsSync(file)) {
      process.loadEnvFile(file);
    }
  }
}
