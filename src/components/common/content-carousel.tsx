"use client";

import { Pause, Play } from "lucide-react";
import { Children, isValidElement, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { useAutoplay } from "@/components/common/use-autoplay";
import { useSlideTween } from "@/components/common/use-slide-tween";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  type CarouselOptions,
  CarouselPrevious,
  useCarousel,
} from "@/components/ui/carousel";
import { REDUCED_MOTION_QUERY } from "@/constants";
import { formatTemplate } from "@/lib/format-template";
import { cn } from "@/lib/utils";

/** Embla scroll duration (not milliseconds): higher is slower. */
const SCROLL_DURATION = 30;

const CAROUSEL_OPTIONS: CarouselOptions = {
  align: "start",
  loop: true,
  duration: SCROLL_DURATION,
  breakpoints: { [REDUCED_MOTION_QUERY]: { duration: 0 } },
};

export interface CarouselLabels {
  roleDescription: string;
  slideRoleDescription: string;
  /** Template with `{current}` and `{total}`. */
  slideLabel: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
}

interface ContentCarouselProps {
  label: string;
  labels: CarouselLabels;
  /** Slide sizing, as `basis-*` utilities. */
  itemClassName?: string;
  /** One element per slide, each with a stable key. */
  children: ReactNode;
  /**
   * Extends the strip to the right edge of the screen. Needs an ancestor with
   * `@container` that spans the screen.
   */
  bleed?: boolean;
}

interface ControlsProps {
  labels: CarouselLabels;
  playing: boolean;
  onTogglePlay: () => void;
}

function Controls({ labels, playing, onTogglePlay }: ControlsProps) {
  const { canScrollPrev, canScrollNext } = useCarousel();

  return (
    // Invisible instead of removed, so showing the controls never shifts layout.
    // From `lg` they sit beside the section heading and take no row of their own.
    <div
      className={cn(
        "mt-5 flex justify-end gap-3 lg:absolute lg:right-0 lg:bottom-full lg:mt-0 lg:mb-8",
        !canScrollPrev && !canScrollNext && "invisible",
      )}
    >
      <Button variant="ghost" size="icon" type="button" onClick={onTogglePlay}>
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        <span className="sr-only">{playing ? labels.pause : labels.play}</span>
      </Button>
      <CarouselPrevious label={labels.previous} />
      <CarouselNext label={labels.next} />
    </div>
  );
}

/** The one carousel of the site. Slides are rendered by the caller. */
export function ContentCarousel({
  label,
  labels,
  itemClassName,
  children,
  bleed = false,
}: ContentCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const slides = Children.toArray(children);

  useSlideTween(api);
  const { playing, toggle } = useAutoplay(api);

  // Embla picks its own duration when a drag is released, so settle instantly.
  useEffect(() => {
    if (!api) {
      return;
    }

    const settle = () => {
      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
        api.scrollTo(api.selectedScrollSnap(), true);
      }
    };

    api.on("pointerUp", settle);

    return () => {
      api.off("pointerUp", settle);
    };
  }, [api]);

  return (
    <Carousel
      opts={CAROUSEL_OPTIONS}
      setApi={setApi}
      roleDescription={labels.roleDescription}
      slideRoleDescription={labels.slideRoleDescription}
      aria-label={label}
    >
      {/*
       * The padding leaves room for focus rings inside the clipped viewport.
       * It must not exceed the slide gap (16px), or looping slides would be
       * seen jumping from one side to the other. To bleed, the viewport itself
       * grows to the screen edge (not its padding), so Embla measures the
       * whole visible width and slides only jump out of sight.
       */}
      <CarouselContent
        viewportClassName={cn(
          "-my-1.5 -ml-4 py-1.5 pl-4 lg:-ml-1.5 lg:pl-1.5",
          bleed ? "mr-[calc(50%-50cqw)]" : "-mr-4 pr-4 lg:-mr-1.5 lg:pr-1.5",
        )}
      >
        {slides.map((slide, index) => (
          <CarouselItem
            key={isValidElement(slide) ? slide.key : index}
            className={itemClassName}
            aria-label={formatTemplate(labels.slideLabel, {
              current: index + 1,
              total: slides.length,
            })}
          >
            {/* Scaled and faded by `useSlideTween`. */}
            <div className="h-full">{slide}</div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <Controls labels={labels} playing={playing} onTogglePlay={toggle} />
    </Carousel>
  );
}
