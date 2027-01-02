"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { ContainedImage } from "@/components/common/contained-image";
import { Photo } from "@/components/common/photo";
import { useWallMotion } from "@/components/sections/use-wall-motion";
import { ArrowButton } from "@/components/ui/arrow-button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatTemplate } from "@/lib/format-template";
import { arrowDirection, type Direction, hasModifierKey } from "@/lib/keyboard";
import { type WallTile, wallSizes, wallTiles } from "@/lib/photo-wall";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/types";

const PHONE_SPANS: Record<WallTile["phone"], string> = {
  big: "col-span-2 row-span-2",
  small: "",
};

/* They set both spans, because they also undo those of phones. */
const DESKTOP_SPANS: Record<WallTile["desktop"], string> = {
  big: "md:col-span-2 md:row-span-2",
  tall: "md:col-span-1 md:row-span-2",
  small: "md:col-span-1 md:row-span-1",
  half: "md:col-span-3 md:row-span-2",
};

/** Widest the photo can be inside the lightbox, in CSS pixels. */
const LIGHTBOX_WIDTH = 720;

interface GalleryWallProps {
  items: GalleryItem[];
  labels: Dictionary["gallery"];
}

/** Seen only while a photo turns around, like a card. */
function CardBack() {
  return (
    <span
      aria-hidden
      className="absolute inset-0 flex rotate-y-180 items-center justify-center rounded-card bg-brand backface-hidden"
    >
      <svg viewBox="0 0 24 24" className="w-1/4 max-w-20 fill-foreground">
        <path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z" />
      </svg>
    </span>
  );
}

/** Photos of different sizes. Each one opens large, with the others beside. */
export function GalleryWall({ items, labels }: GalleryWallProps) {
  const [open, setOpen] = useState(false);
  // Kept after closing, so the photo stays in place during the exit animation.
  const [shownIndex, setShownIndex] = useState(0);
  // -1 or 1 slides the next photo in from that side; 0 swaps it at once.
  const [direction, setDirection] = useState(0);
  const openerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const shown = items[shownIndex];
  const tiles = wallTiles(items.length);

  useWallMotion(listRef);

  const step = (offset: Direction, animate: boolean) => {
    setDirection(animate ? offset : 0);
    setShownIndex((index) => (index + offset + items.length) % items.length);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = arrowDirection(event.key);

    if (direction && !hasModifierKey(event)) {
      event.preventDefault();
      step(direction, false);
    }
  };

  return (
    <>
      {/* Edge to edge, with the same space around the photos as between them. */}
      <ul
        ref={listRef}
        className="mx-[calc(50%-50cqw)] grid auto-rows-[60cqw] grid-cols-2 gap-2 px-2 md:auto-rows-[min(19cqw,22rem)] md:grid-cols-6 lg:gap-3 lg:px-3"
      >
        {items.slice(0, tiles.length).map((item, index) => {
          const tile = tiles[index];

          return tile ? (
            <li
              key={item.id}
              className={cn(
                PHONE_SPANS[tile.phone],
                DESKTOP_SPANS[tile.desktop],
              )}
            >
              <button
                type="button"
                aria-label={formatTemplate(labels.openImage, {
                  alt: item.image.alt,
                })}
                aria-haspopup="dialog"
                onClick={(event) => {
                  openerRef.current = event.currentTarget;
                  setDirection(0);
                  setShownIndex(index);
                  setOpen(true);
                }}
                className="group relative block size-full pressable cursor-zoom-in rounded-card transform-3d"
              >
                <span className="absolute inset-0 overflow-hidden rounded-card bg-muted backface-hidden">
                  <Photo
                    src={item.image.src}
                    alt=""
                    fill
                    sizes={wallSizes(tile, item.image)}
                    className="object-cover transition-[scale] duration-250 motion-safe:group-hover:scale-103"
                  />
                </span>
                <CardBack />
              </button>
            </li>
          ) : null;
        })}
      </ul>

      {/* Outside the list, so lightbox key presses never reach it. */}
      <Dialog open={open} onOpenChange={setOpen}>
        {shown ? (
          <DialogContent
            closeLabel={labels.close}
            aria-describedby={undefined}
            onKeyDown={handleKeyDown}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              openerRef.current?.focus({ preventScroll: true });
            }}
            className="gap-3 p-3 pt-14 sm:max-w-3xl sm:p-4 sm:pt-14"
          >
            <DialogTitle className="sr-only">
              {labels.lightboxTitle}
            </DialogTitle>
            <div className="h-[min(calc(100dvh-9.5rem),36rem)] min-w-0 overflow-hidden">
              {/* A new element per photo, so rapid clicks never queue. */}
              <div
                key={shown.id}
                className={cn(
                  "relative flex size-full items-center justify-center",
                  direction !== 0 &&
                    "transition-[opacity,translate] duration-200 starting:opacity-0",
                  direction === 1 && "motion-safe:starting:translate-x-6",
                  direction === -1 && "motion-safe:starting:-translate-x-6",
                )}
              >
                <ContainedImage
                  image={shown.image}
                  displayWidth={LIGHTBOX_WIDTH}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <ArrowButton
                direction={-1}
                label={labels.previous}
                onClick={(event) => step(-1, event.detail > 0)}
              />
              <p aria-live="polite" className="text-muted-foreground">
                {formatTemplate(labels.counter, {
                  current: shownIndex + 1,
                  total: items.length,
                })}
              </p>
              <ArrowButton
                direction={1}
                label={labels.next}
                onClick={(event) => step(1, event.detail > 0)}
              />
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </>
  );
}
