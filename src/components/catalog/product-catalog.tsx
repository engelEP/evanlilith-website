"use client";

import { useEffect, useRef, useState } from "react";

import {
  isLargeTile,
  MOSAIC_GRID,
  tileClassName,
} from "@/components/catalog/mosaic";
import { ProductTile, TileSkeleton } from "@/components/catalog/product-tile";
import { useCatalogPages } from "@/components/catalog/use-catalog-pages";
import type { ProductLabels } from "@/components/products/product-dialog";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatTemplate } from "@/lib/format-template";
import { cn } from "@/lib/utils";
import type { Category, ProductListingPage } from "@/types";

const SEARCH_DELAY_MS = 300;
const SEARCH_MAX = 80;
/** Tiles drawn while a page arrives: one turn of the mosaic. */
const SKELETONS = 10;
/** How far below the screen the next page starts to load. */
const LOAD_AHEAD = "800px";

interface ProductCatalogProps {
  /** The first page, which comes with the document. */
  first: ProductListingPage;
  collections: readonly Pick<Category, "id" | "name">[];
  locale: Locale;
  labels: Dictionary["catalog"];
  productLabels: ProductLabels;
}

/** Every product in a mosaic that grows as the visitor scrolls. */
export function ProductCatalog({
  first,
  collections,
  locale,
  labels,
  productLabels,
}: ProductCatalogProps) {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("");
  const { items, nextCursor, status, loadMore } = useCatalogPages(
    first,
    locale,
    { search, collection },
  );
  const endRef = useRef<HTMLDivElement>(null);
  const isLoading = status === "loading";
  const canLoad = status === "idle" && nextCursor !== null;
  const hasMore = nextCursor !== null || isLoading;

  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), SEARCH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [typed]);

  const loadMoreRef = useRef(loadMore);

  useEffect(() => {
    loadMoreRef.current = loadMore;
  });

  // Observed again after each page: the end may still be in view.
  useEffect(() => {
    const end = endRef.current;

    if (!end || !canLoad) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          loadMoreRef.current();
        }
      },
      { rootMargin: LOAD_AHEAD },
    );

    observer.observe(end);

    return () => observer.disconnect();
  }, [canLoad, items.length]);

  const filters = [{ id: "", name: labels.allCollections }, ...collections];

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div
          role="group"
          aria-label={labels.collectionsLabel}
          className="flex flex-wrap gap-2"
        >
          {filters.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === collection}
              onClick={() => setCollection(id)}
              className="min-h-11 pressable cursor-pointer rounded-full border-2 px-4 font-semibold hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-brand"
            >
              {name}
            </button>
          ))}
        </div>
        <label className="flex w-full flex-col gap-1.5 lg:max-w-xs">
          <span className="font-semibold">{labels.search}</span>
          <input
            type="search"
            value={typed}
            maxLength={SEARCH_MAX}
            autoComplete="off"
            onChange={(event) => setTyped(event.target.value)}
            className="min-h-12 rounded-xl border-2 border-transparent bg-muted px-4 text-base focus-visible:border-ring"
          />
        </label>
      </div>

      <ul className={MOSAIC_GRID} aria-busy={isLoading}>
        {items.map((listing, index) => {
          const isLarge = isLargeTile(index, items.length, hasMore);

          return (
            <li key={listing.product.id} className={tileClassName(isLarge)}>
              <ProductTile
                listing={listing}
                isLarge={isLarge}
                locale={locale}
                labels={productLabels}
              />
            </li>
          );
        })}
        {isLoading ? <SkeletonTiles from={items.length} /> : null}
      </ul>

      {/* Where the next page starts to load. */}
      <div ref={endRef} aria-hidden />

      <div
        role="status"
        className={cn(
          "flex flex-col items-center gap-4 text-center text-lg text-muted-foreground",
          (status === "failed" || (!isLoading && items.length === 0)) &&
            "py-12",
        )}
      >
        {isLoading ? <span className="sr-only">{labels.loading}</span> : null}
        {status === "idle" && items.length === 0 ? (
          <p>
            {search
              ? formatTemplate(labels.notFound, { text: search })
              : labels.empty}
          </p>
        ) : null}
        {status === "failed" ? (
          <>
            <p>{labels.failed}</p>
            <Button type="button" variant="outline" onClick={loadMore}>
              {labels.retry}
            </Button>
          </>
        ) : null}
      </div>
    </>
  );
}

/** Tiles that continue the mosaic from that place. */
export function SkeletonTiles({ from = 0 }: { from?: number }) {
  return Array.from({ length: SKELETONS }, (_, offset) => {
    const isLarge = isLargeTile(from + offset, from + SKELETONS, true);

    return (
      <li key={`skeleton-${offset}`} className={tileClassName(isLarge)}>
        <TileSkeleton isLarge={isLarge} />
      </li>
    );
  });
}
