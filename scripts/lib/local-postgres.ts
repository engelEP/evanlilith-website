import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";

import EmbeddedPostgres from "embedded-postgres";

const HOST = "127.0.0.1";
const USER = "postgres";
const PASSWORD = "postgres";

interface LocalPostgresOptions {
  /** Keeps the data here. Without it, a temporary folder removed on `stop`. */
  dataDir?: string;
  port?: number;
}

async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();

    server.once("error", reject);
    server.listen(0, HOST, () => {
      const address = server.address();

      server.close(() => {
        if (address !== null && typeof address === "object") {
          resolve(address.port);
        } else {
          reject(new Error("No free port."));
        }
      });
    });
  });
}

/** A real Postgres from node_modules: no Docker and no system install. */
export async function startLocalPostgres(options: LocalPostgresOptions = {}) {
  const temporary = options.dataDir === undefined;
  const dataDir =
    options.dataDir ?? (await mkdtemp(path.join(tmpdir(), "evanlilith-pg-")));
  const port = options.port ?? (await freePort());
  const errors: string[] = [];
  const postgres = new EmbeddedPostgres({
    databaseDir: dataDir,
    port,
    user: USER,
    password: PASSWORD,
    persistent: !temporary,
    // The install script that creates the library links is not allowed to run.
    autoRehydrateSymlinks: true,
    initdbFlags: ["--encoding=UTF8"],
    // TCP on this computer only, and no Unix socket in a system folder.
    postgresFlags: ["-h", HOST, "-k", ""],
    onLog: (message) => errors.push(String(message)),
    onError: (message) => errors.push(String(message)),
  });

  const remove = async () => {
    if (temporary) {
      await rm(dataDir, { recursive: true, force: true });
    }
  };

  try {
    if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
      await postgres.initialise();
    }

    await postgres.start();
  } catch (error) {
    // Not stopped here: the server is already gone, and `stop` would wait for
    // it forever, ending the process with a successful status.
    await remove();
    throw new Error(
      `Local Postgres did not start.\n${errors.slice(-10).join("")}`,
      { cause: error },
    );
  }

  return {
    url: (database = "postgres") =>
      `postgresql://${USER}:${PASSWORD}@${HOST}:${port}/${database}`,
    createDatabase: (name: string) => postgres.createDatabase(name),
    stop: async () => {
      await postgres.stop();
      await remove();
    },
  };
}
