import { useEffect } from "react";

import type { CarouselApi } from "@/components/ui/carousel";
import { REDUCED_MOTION_QUERY } from "@/constants";
import { isOutOfSight } from "@/lib/out-of-sight";

/** Time each position stays still. */
const DELAY_MS = 5000;
/** Moving through the carousel by keyboard holds it. */
const FOCUSED_SELECTOR = ":has(:focus-visible)";
/** So does pointing at it. Touch screens keep `:hover` after a tap. */
const HOVERED_SELECTOR = ":hover";
const CAN_HOVER_QUERY = "(hover: hover)";
/** The whole carousel, with its buttons. */
const CAROUSEL_SELECTOR = '[data-slot="carousel"]';

/** Whether at least half of the element's height is on screen. */
function isInView(element: Element): boolean {
  const { top, bottom, height } = element.getBoundingClientRect();

  return Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height / 2;
}

/**
 * Advances the carousel on its own while it is on screen. There is no pause
 * button, so the first press or key inside it stops it for good, and with
 * reduced motion it never starts.
 */
export function useAutoplay(api: CarouselApi, enabled: boolean) {
  useEffect(() => {
    if (!api || !enabled || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      return;
    }

    const root = api.rootNode().closest(CAROUSEL_SELECTOR) ?? api.rootNode();
    const canHover = window.matchMedia(CAN_HOVER_QUERY);
    const isHeld = () =>
      root.matches(FOCUSED_SELECTOR) ||
      (canHover.matches && root.matches(HOVERED_SELECTOR));

    const timer = window.setInterval(() => {
      if (!isOutOfSight(root) && isInView(root) && !isHeld()) {
        api.scrollNext();
      }
    }, DELAY_MS);
    const used = new AbortController();
    const stop = () => {
      window.clearInterval(timer);
      used.abort();
    };

    root.addEventListener("pointerdown", stop, { signal: used.signal });
    root.addEventListener("keydown", stop, { signal: used.signal });

    return stop;
  }, [api, enabled]);
}
