/** `pnpm db:seed`: the content of the repository into an empty database. */
import { seedContent } from "@/server/content/seed-content";

import {
  announceTarget,
  connect,
  databaseUrl,
  run,
} from "../scripts/lib/command";

run(async () => {
  const url = databaseUrl();

  announceTarget(url);

  const db = connect(url);

  try {
    await seedContent(db);
    console.log("Seeded.");
  } finally {
    await db.$disconnect();
  }
});
