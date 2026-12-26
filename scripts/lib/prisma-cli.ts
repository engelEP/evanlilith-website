import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

/**
 * Runs the installed Prisma CLI against one database and returns its status.
 * When quiet, its output is shown only if it fails.
 */
export function runPrisma(
  args: string[],
  directUrl: string,
  { quiet = false } = {},
): number {
  const cli = createRequire(`${process.cwd()}/`).resolve(
    "prisma/build/index.js",
  );
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [cli, ...args],
    {
      stdio: quiet ? "pipe" : "inherit",
      env: { ...process.env, DIRECT_URL: directUrl },
    },
  );

  if (quiet && status !== 0) {
    console.error(`${stdout}${stderr}`);
  }

  return status ?? 1;
}
