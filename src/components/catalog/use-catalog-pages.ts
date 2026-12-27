import { useEffect, useRef, useState } from "react";

import { CATALOG_API_PATH } from "@/constants";
import type { Locale } from "@/i18n/config";
import type { CatalogItem, CatalogItemPage } from "@/types";

export interface CatalogQuery {
  search: string;
  /** Id of a collection, or empty for all of them. */
  collection: string;
}

interface CatalogState extends CatalogItemPage {
  key: string;
  status: "idle" | "loading" | "failed";
}

interface Visit {
  locale: Locale;
  query: CatalogQuery;
  state: CatalogState;
}

/**
 * What the visitor was looking at, so that coming back from a product finds the
 * same products and the same place. It lasts until the document is loaded again.
 */
let lastVisit: Visit | undefined;

export function lastQuery(locale: Locale): CatalogQuery {
  return lastVisit?.locale === locale
    ? lastVisit.query
    : { search: "", collection: "" };
}

const NOTHING: CatalogItem[] = [];

async function fetchPage(
  locale: Locale,
  { search, collection }: CatalogQuery,
  cursor: string | null,
  signal: AbortSignal,
): Promise<CatalogItemPage> {
  const query = new URLSearchParams({
    locale,
    ...(search && { search }),
    ...(collection && { collection }),
    ...(cursor && { cursor }),
  });
  const response = await fetch(`${CATALOG_API_PATH}?${query}`, { signal });

  if (!response.ok) {
    throw new Error(`The catalog answered ${response.status}`);
  }

  return response.json();
}

/**
 * The products of a query, page by page. The page without a query comes with
 * the document, so only the rest is asked for.
 */
export function useCatalogPages(
  first: CatalogItemPage,
  locale: Locale,
  query: CatalogQuery,
) {
  const key = JSON.stringify([query.search, query.collection]);
  const isStart = !query.search && !query.collection;
  const start = (): CatalogState =>
    isStart
      ? { ...first, key, status: "idle" }
      : { items: NOTHING, nextCursor: null, key, status: "loading" };
  const [state, setState] = useState(() =>
    lastVisit?.locale === locale && lastVisit.state.key === key
      ? lastVisit.state
      : start(),
  );
  const request = useRef<AbortController>(null);

  // Another query starts from its beginning, before anything is painted.
  if (state.key !== key) {
    setState(start());
  }

  async function load(cursor: string | null) {
    request.current?.abort();

    const controller = new AbortController();

    request.current = controller;
    setState((current) => ({ ...current, status: "loading" }));

    try {
      const page = await fetchPage(locale, query, cursor, controller.signal);

      if (!controller.signal.aborted) {
        setState((current) => ({
          key,
          items: cursor ? [...current.items, ...page.items] : page.items,
          nextCursor: page.nextCursor,
          status: "idle",
        }));
      }
    } catch {
      if (!controller.signal.aborted) {
        setState((current) => ({ ...current, status: "failed" }));
      }
    }
  }

  const loadStart = useRef(() => {});
  const needsStart = useRef(false);

  useEffect(() => {
    loadStart.current = () => void load(null);
    needsStart.current = state.status === "loading" && state.items.length === 0;

    if (state.status === "idle") {
      lastVisit = { locale, query, state };
    }
  });

  useEffect(() => {
    if (needsStart.current) {
      loadStart.current();
    }

    return () => request.current?.abort();
  }, [key]);

  return {
    ...state,
    /** Loads what follows, or tries again what failed. */
    loadMore: () => void load(state.items.length > 0 ? state.nextCursor : null),
  };
}
