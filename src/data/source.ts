/** Chooses between the content of the repository and the database. */
import "server-only";

import { unstable_cache } from "next/cache";

import { env } from "@/config/env";
import { CONTENT_SOURCES, LOCAL_IMAGE_BASE } from "@/constants";
import { DatabaseUnavailableError } from "@/data/unavailable";

/** How soon a page built with the fallback looks for the database again. */
const RETRY_SECONDS = 60;

interface Source<T> {
  records: T;
  imageBase: string;
}

/**
 * A cached read with an expiry is what makes Next.js generate the page again.
 * Without it, the page would keep the fallback until the next deployment.
 */
const retrySoon = unstable_cache(
  async () => true,
  ["content", "fallback", env.contentCacheVersion],
  { revalidate: RETRY_SECONDS },
);

export async function fromSource<T>(
  repository: T,
  readDatabase: () => Promise<T>,
): Promise<Source<T>> {
  const fallback = { records: repository, imageBase: LOCAL_IMAGE_BASE };

  if (env.contentSource === CONTENT_SOURCES.static) {
    return fallback;
  }

  try {
    return {
      records: await readDatabase(),
      imageBase: env.storagePublicUrl ?? LOCAL_IMAGE_BASE,
    };
  } catch (error) {
    /*
     * Only while building, when there is no earlier page to keep. Afterwards
     * the error has to reach Next.js, which then keeps the last good page:
     * newer than the content of the repository.
     */
    if (
      !(error instanceof DatabaseUnavailableError) ||
      !env.contentFallback ||
      !env.isBuild
    ) {
      throw error;
    }

    console.warn(`⚠ Using the content of the repository. ${error.message}`);
    await retrySoon();

    return fallback;
  }
}
