"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { ContainedImage } from "@/components/common/contained-image";
import {
  type CarouselLabels,
  ContentCarousel,
} from "@/components/common/content-carousel";
import { Photo } from "@/components/common/photo";
import { ArrowButton } from "@/components/ui/arrow-button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatTemplate } from "@/lib/format-template";
import { arrowDirection, type Direction, hasModifierKey } from "@/lib/keyboard";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/types";

/** Tallest the strip gets, in CSS pixels. */
const STRIP_MAX_HEIGHT = 460;
/** Shared height of the strip, from which every slide takes its width. */
const STRIP_HEIGHT = `clamp(18.75rem, 13rem + 17vw, ${STRIP_MAX_HEIGHT / 16}rem)`;

/** Widest the photo can be inside the lightbox, in CSS pixels. */
const LIGHTBOX_WIDTH = 720;

interface GalleryCarouselProps {
  items: GalleryItem[];
  labels: Dictionary["gallery"];
  carouselLabel: string;
  carouselLabels: CarouselLabels;
}

export function GalleryCarousel({
  items,
  labels,
  carouselLabel,
  carouselLabels,
}: GalleryCarouselProps) {
  const [open, setOpen] = useState(false);
  // Kept after closing, so the photo stays in place during the exit animation.
  const [shownIndex, setShownIndex] = useState(0);
  // -1 or 1 slides the next photo in from that side; 0 swaps it at once.
  const [direction, setDirection] = useState(0);
  const openerRef = useRef<HTMLButtonElement>(null);
  const shown = items[shownIndex];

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
      <ContentCarousel
        label={carouselLabel}
        labels={carouselLabels}
        itemClassName="basis-auto"
        bleed
      >
        {items.map((item, index) => {
          const ratio = item.image.width / item.image.height;

          return (
            <div key={item.id}>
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
                className="group relative block pressable cursor-zoom-in overflow-hidden rounded-card bg-muted"
                style={{
                  height: STRIP_HEIGHT,
                  width: `calc(${STRIP_HEIGHT} * ${ratio})`,
                }}
              >
                <Photo
                  src={item.image.src}
                  alt=""
                  fill
                  sizes={`${Math.ceil(STRIP_MAX_HEIGHT * ratio)}px`}
                  className="object-cover transition-[scale] duration-250 motion-safe:group-hover:scale-103"
                />
              </button>
            </div>
          );
        })}
      </ContentCarousel>

      {/* Outside the carousel, so lightbox key presses never reach it. */}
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
