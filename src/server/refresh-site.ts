import "server-only";

import { revalidateTag } from "next/cache";
import { after } from "next/server";

import type { CONTENT_TAGS } from "@/constants";
import { localePath, locales } from "@/i18n/config";

type ContentTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS];

const TIMEOUT_MS = 20_000;

/**
 * Marks content as changed. Visitors keep getting the current page while the
 * new one is generated, also if the database fails meanwhile. The visits made
 * here start that work, so the next visitor already sees the change.
 */
export function refreshSite(request: Request, tags: readonly ContentTag[]) {
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  // The deployment that got the request, which in a preview is not the site.
  const { origin } = new URL(request.url);

  after(async () => {
    await Promise.allSettled(
      locales.map((locale) =>
        fetch(new URL(localePath(locale), origin), {
          cache: "no-store",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        }),
      ),
    );
  });
}
