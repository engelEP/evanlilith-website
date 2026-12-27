"use client";

import Link from "next/link";
import { useState } from "react";

import { NailFrame } from "@/components/common/nail-frame";
import { Photo } from "@/components/common/photo";
import { type Locale, localePath, PAGES } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { CatalogItem } from "@/types";

/** Narrower photos would look blurred over a large tile. */
const LARGE_PHOTO_MIN_WIDTH = 600;

const SMALL_SIZES = "(min-width: 80rem) 270px, (min-width: 48rem) 23vw, 46vw";
const LARGE_SIZES = "(min-width: 80rem) 570px, (min-width: 48rem) 48vw, 92vw";

interface ProductTileProps {
  item: CatalogItem;
  isLarge: boolean;
  locale: Locale;
}

/** Only the photo and the name: the rest is in the page of the product. */
export function ProductTile({ item, isLarge, locale }: ProductTileProps) {
  // Loading ahead every page on screen would be hundreds of requests.
  const [wanted, setWanted] = useState(false);
  const want = () => setWanted(true);
  const { id, name, image } = item;
  const isFramed = isLarge && image.width < LARGE_PHOTO_MIN_WIDTH;

  return (
    <article className="group relative flex h-full flex-col transition-[scale] duration-160 active:motion-safe:scale-[0.97]">
      <div
        className={cn(
          "relative aspect-4/5 overflow-hidden rounded-card bg-muted",
          // Beside two rows of small ones, it takes their height.
          isLarge && "md:aspect-auto md:min-h-0 md:flex-1",
          isFramed && "flex items-center justify-center bg-brand",
        )}
      >
        {isFramed ? (
          <NailFrame className="aspect-7/10 h-4/5 max-h-120 rotate-6 border-4 transition-[rotate] duration-250 motion-safe:group-hover:rotate-9">
            <Photo
              src={image.src}
              alt={image.alt}
              fill
              sizes="350px"
              className="scale-110 object-cover"
            />
          </NailFrame>
        ) : (
          <Photo
            src={image.src}
            alt={image.alt}
            fill
            sizes={isLarge ? LARGE_SIZES : SMALL_SIZES}
            className="object-cover transition-[scale] duration-250 motion-safe:group-hover:scale-103"
          />
        )}
      </div>
      <h2
        className={cn(
          "mt-3 text-lg leading-snug transition-colors group-hover:text-link",
          isLarge && "text-2xl",
        )}
      >
        <Link
          href={localePath(locale, PAGES.catalog, id)}
          prefetch={wanted ? null : false}
          onPointerEnter={want}
          onFocus={want}
          className="after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:shadow-none! focus-visible:outline-none focus-visible:after:shadow-[0_0_0_7px_var(--background)] focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring focus-visible:after:outline-solid"
        >
          {name}
        </Link>
      </h2>
    </article>
  );
}
