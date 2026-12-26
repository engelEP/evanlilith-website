/** Chooses between the content of the repository and the database. */
import "server-only";

import { env } from "@/config/env";
import { CONTENT_SOURCES, LOCAL_IMAGE_BASE } from "@/constants";

export async function fromSource<T>(
  repository: T,
  readDatabase: () => Promise<T>,
): Promise<{ records: T; imageBase: string }> {
  if (env.contentSource === CONTENT_SOURCES.static) {
    return { records: repository, imageBase: LOCAL_IMAGE_BASE };
  }

  return {
    records: await readDatabase(),
    imageBase: env.storagePublicUrl ?? LOCAL_IMAGE_BASE,
  };
}
