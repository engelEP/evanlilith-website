import { useEffect, useState, useSyncExternalStore } from "react";

import type { CarouselApi } from "@/components/ui/carousel";
import { REDUCED_MOTION_QUERY } from "@/constants";

/** Time each position stays still. */
const DELAY_MS = 5000;
/** Moving through the carousel by keyboard holds it. */
const FOCUSED_SELECTOR = ":has(:focus-visible)";
/** So does pointing at it. Touch screens keep `:hover` after a tap. */
const HOVERED_SELECTOR = ":hover";
const CAN_HOVER_QUERY = "(hover: hover)";
/** An open dialog hides the page behind it from assistive technology. */
const BEHIND_DIALOG_SELECTOR = '[aria-hidden="true"]';

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

/** Whether at least half of the element's height is on screen. */
function isInView(element: HTMLElement): boolean {
  const { top, bottom, height } = element.getBoundingClientRect();

  return Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height / 2;
}

/**
 * Advances the carousel on its own while it is on screen and nobody is using
 * it. With reduced motion it waits for the visitor to start it.
 */
export function useAutoplay(api: CarouselApi) {
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const [choice, setChoice] = useState<boolean>();
  const playing = choice ?? !reducedMotion;

  useEffect(() => {
    if (!api || !playing) {
      return;
    }

    const root = api.rootNode();
    const canHover = window.matchMedia(CAN_HOVER_QUERY);
    let timer: number | undefined;

    const isHeld = () =>
      root.matches(FOCUSED_SELECTOR) ||
      (canHover.matches && root.matches(HOVERED_SELECTOR));

    const stop = () => window.clearInterval(timer);
    const restart = () => {
      stop();
      timer = window.setInterval(() => {
        if (
          !document.hidden &&
          isInView(root) &&
          !isHeld() &&
          !root.closest(BEHIND_DIALOG_SELECTOR)
        ) {
          api.scrollNext();
        }
      }, DELAY_MS);
    };

    // Every move, by hand or not, and every release gets the full delay.
    api.on("select", restart).on("pointerDown", stop).on("pointerUp", restart);
    root.addEventListener("pointerleave", restart);
    restart();

    return () => {
      stop();
      api
        .off("select", restart)
        .off("pointerDown", stop)
        .off("pointerUp", restart);
      root.removeEventListener("pointerleave", restart);
    };
  }, [api, playing]);

  return { playing, toggle: () => setChoice(!playing) };
}
