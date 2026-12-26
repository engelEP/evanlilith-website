import { useEffect } from "react";

import type { CarouselApi } from "@/components/ui/carousel";
import { REDUCED_MOTION_QUERY, SLIDE_MEDIA_ATTRIBUTE } from "@/constants";

/** Look of a slide that is completely out of view. */
// Gentle: slides are large and the peek reaches the screen edge.
const MIN_SCALE = 0.94;
const MIN_OPACITY = 0.6;
/** Sub-pixel rounding that still counts as fully visible, in CSS pixels. */
const VISIBILITY_TOLERANCE = 1;
/** Eases the first paint, so hydration does not snap the peeking slide. */
const FIRST_PAINT_MS = 300;

const EVENTS = ["scroll", "settle", "select", "reInit", "slideFocus"] as const;

function visibleRatio(slide: HTMLElement, start: number, end: number): number {
  const rect = slide.getBoundingClientRect();
  // The left padding of a slide is the gap between cards, not content.
  const left = rect.left + parseFloat(getComputedStyle(slide).paddingLeft);
  const width = rect.right - left;
  const visible = Math.min(end, rect.right) - Math.max(start, left);

  if (width <= 0 || visible >= width - VISIBILITY_TOLERANCE) {
    return 1;
  }

  return Math.max(0, visible / width);
}

/**
 * Scales and fades slides by how much of them is in view. It styles the first
 * child of each slide, because Embla moves the slide itself when looping.
 * Where a slide has text, only its photo fades, to keep the text contrast.
 */
export function useSlideTween(api: CarouselApi) {
  useEffect(() => {
    if (!api) {
      return;
    }

    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    const targets = () =>
      api.slideNodes().flatMap((slide) => {
        const content = slide.firstElementChild;

        if (!(content instanceof HTMLElement)) {
          return [];
        }

        const media = content.querySelector<HTMLElement>(
          `[${SLIDE_MEDIA_ATTRIBUTE}]`,
        );

        return [{ slide, content, media: media ?? content }];
      });
    let queued = false;
    let active = true;

    function paint() {
      queued = false;

      if (!api || !active) {
        return;
      }

      const viewport = api.rootNode();
      const { paddingLeft, paddingRight } = getComputedStyle(viewport);
      const box = viewport.getBoundingClientRect();
      const start = box.left + parseFloat(paddingLeft);
      const end = box.right - parseFloat(paddingRight);

      // Measure everything first, then write.
      const frames = targets().map(({ slide, content, media }) => ({
        content,
        media,
        ratio: reducedMotion.matches ? 1 : visibleRatio(slide, start, end),
      }));

      for (const { content, media, ratio } of frames) {
        const full = ratio === 1;
        content.style.transform = full
          ? ""
          : `scale(${MIN_SCALE + (1 - MIN_SCALE) * ratio})`;
        media.style.opacity = full
          ? ""
          : String(MIN_OPACITY + (1 - MIN_OPACITY) * ratio);
      }
    }

    // Embla emits `scroll` before it moves the slides, so read them afterwards.
    function schedule() {
      if (!queued) {
        queued = true;
        queueMicrotask(paint);
      }
    }

    const setTransition = (value: string) => {
      for (const { content, media } of targets()) {
        content.style.transition = value;
        media.style.transition = value;
      }
    };

    if (!reducedMotion.matches) {
      setTransition(
        `transform ${FIRST_PAINT_MS}ms var(--ease-out), opacity ${FIRST_PAINT_MS}ms var(--ease-out)`,
      );
    }

    const timeout = window.setTimeout(setTransition, FIRST_PAINT_MS, "");

    for (const event of EVENTS) {
      api.on(event, schedule);
    }

    reducedMotion.addEventListener("change", schedule);
    schedule();

    return () => {
      active = false;
      window.clearTimeout(timeout);
      reducedMotion.removeEventListener("change", schedule);

      for (const event of EVENTS) {
        api.off(event, schedule);
      }
    };
  }, [api]);
}
