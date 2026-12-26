/** `pnpm content:export [folder]`: the content and photos, as a backup. */
import path from "node:path";

import { exportContent } from "@/server/content/export-content";

import {
  announceTarget,
  args,
  connect,
  databaseUrl,
  photoStorage,
  run,
} from "./lib/command";

run(async () => {
  const url = databaseUrl();
  const storage = photoStorage();

  announceTarget(url, storage);

  const folder =
    args[0] ??
    path.join("exports", new Date().toISOString().replaceAll(":", "-"));
  const db = connect(url);

  try {
    const content = await exportContent(db, storage, folder);

    console.log(
      `Exported ${content.products.length} products and ${content.images.length} photos to ${folder}`,
    );
  } finally {
    await db.$disconnect();
  }
});
