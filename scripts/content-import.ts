/** `pnpm content:import <folder>`: into an empty, migrated database. */
import { importContent } from "@/server/content/import-content";

import {
  announceTarget,
  args,
  connect,
  databaseUrl,
  photoStorage,
  run,
} from "./lib/command";

run(async () => {
  const [folder] = args;

  if (!folder) {
    throw new Error("Which folder? pnpm content:import exports/<folder>");
  }

  const url = databaseUrl();
  const storage = photoStorage();

  announceTarget(url, storage);

  const db = connect(url);

  try {
    const content = await importContent(db, storage, folder);

    console.log(
      `Imported ${content.products.length} products and ${content.images.length} photos.`,
    );
  } finally {
    await db.$disconnect();
  }
});
