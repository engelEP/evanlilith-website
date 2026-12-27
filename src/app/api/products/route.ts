import { z } from "zod";

import { getCatalogPage } from "@/data/products";
import { locales } from "@/i18n/config";

const SEARCH_MAX = 80;

const input = z.strictObject({
  locale: z.enum(locales),
  search: z.string().trim().max(SEARCH_MAX).optional(),
  collection: z
    .string()
    .regex(/^[a-z0-9-]{1,80}$/)
    .optional(),
  cursor: z
    .string()
    .regex(/^[a-z0-9-]{1,80}$/i)
    .optional(),
});

/** Shared for a minute, so many visitors cost the database one query. */
const CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";

/** The next pages of the catalog. Public: only what the site already shows. */
export async function GET(request: Request): Promise<Response> {
  const parsed = input.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );

  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }

  const { locale, ...filter } = parsed.data;

  try {
    const page = await getCatalogPage(locale, filter);

    return Response.json(page, { headers: { "Cache-Control": CACHE } });
  } catch (error) {
    // The reads already leave credentials out of their messages.
    console.error(
      "Catalog:",
      error instanceof Error ? error.message : "unknown error",
    );

    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
