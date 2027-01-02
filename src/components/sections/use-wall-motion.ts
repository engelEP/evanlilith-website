import { type RefObject, useEffect } from "react";

import { REDUCED_MOTION_QUERY } from "@/constants";
import { isOutOfSight } from "@/lib/out-of-sight";

/* Curves of `globals.css`. */
const EASE_OUT = "--ease-out";
const EASE_IN_OUT = "--ease-in-out";

/** Gives depth to the turns. */
const DEPTH = "perspective(1200px)";

interface Move {
  keyframes: Keyframe[];
  duration: number;
  /** A curve of the site, or one of CSS. */
  easing: typeof EASE_OUT | typeof EASE_IN_OUT | "linear" | "ease-in-out";
  /** Moves the photo inside its tile, instead of the tile. */
  isInside?: boolean;
}

/** How the photos arrive, in turns. All end at rest. */
const ENTRANCES: readonly Move[] = [
  // A card that was face down.
  {
    keyframes: [
      { transform: `${DEPTH} rotateY(-180deg)` },
      { transform: `${DEPTH} rotateY(0deg)` },
    ],
    duration: 900,
    easing: EASE_OUT,
  },
  // Grows in its place.
  {
    keyframes: [
      { opacity: 0, transform: "scale(0.6)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    duration: 650,
    easing: EASE_OUT,
  },
  // A card dealt onto the table.
  {
    keyframes: [
      { opacity: 0, transform: "translate(18%, 35%) rotate(14deg)" },
      { opacity: 1, offset: 0.4 },
      { opacity: 1, transform: "translate(0%, 0%) rotate(0deg)" },
    ],
    duration: 750,
    easing: EASE_OUT,
  },
  // Turned over from the top.
  {
    keyframes: [
      { transform: `${DEPTH} rotateX(180deg)` },
      { transform: `${DEPTH} rotateX(0deg)` },
    ],
    duration: 900,
    easing: EASE_OUT,
  },
  // Comes from close to the visitor.
  {
    keyframes: [
      { opacity: 0, transform: "scale(1.25) rotate(-5deg)" },
      { opacity: 1, transform: "scale(1) rotate(0deg)" },
    ],
    duration: 650,
    easing: EASE_OUT,
  },
];

/** Without movement the photos only fade in. */
const FADE: Move = {
  keyframes: [{ opacity: 0 }, { opacity: 1 }],
  duration: 200,
  easing: EASE_OUT,
};

/** What a photo does now and then. They start and end at rest. */
const GESTURES: readonly Move[] = [
  // The card gives a whole turn.
  {
    keyframes: [
      { transform: `${DEPTH} rotateY(0deg)` },
      { transform: `${DEPTH} rotateY(360deg)` },
    ],
    duration: 1300,
    easing: EASE_IN_OUT,
  },
  // The photo comes closer and goes back.
  {
    keyframes: [
      { transform: "scale(1)", easing: "ease-in-out" },
      { transform: "scale(1.14)", easing: "ease-in-out" },
      { transform: "scale(1)" },
    ],
    duration: 2200,
    easing: "linear",
    isInside: true,
  },
  // The card looks to both sides.
  {
    keyframes: [
      { transform: `${DEPTH} rotateY(0deg)`, easing: "ease-in-out" },
      { transform: `${DEPTH} rotateY(-16deg)`, easing: "ease-in-out" },
      { transform: `${DEPTH} rotateY(12deg)`, easing: "ease-in-out" },
      { transform: `${DEPTH} rotateY(0deg)` },
    ],
    duration: 1600,
    easing: "linear",
  },
  // A small wiggle.
  {
    keyframes: [
      { transform: "rotate(0deg)" },
      { transform: "rotate(-2deg)" },
      { transform: "rotate(1.6deg)" },
      { transform: "rotate(-0.8deg)" },
      { transform: "rotate(0deg)" },
    ],
    duration: 800,
    easing: "ease-in-out",
  },
];

/** How much of a photo has to be on screen before it arrives. */
const ENTER_SHARE = 0.25;
/** Between photos that arrive together. */
const STAGGER_MS = 90;
/** Shortest and longest rest between two gestures. */
const REST_MS = { min: 2200, max: 4500 };

const isReduced = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

function pickRandom<T>(list: readonly T[]): T | undefined {
  return list[Math.floor(Math.random() * list.length)];
}

function isFullyInView(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  const margin = (bottom - top) / 4;

  return top >= -margin && bottom <= window.innerHeight + margin;
}

/** Whether the photo can be seen, has arrived and is not being used. */
function isFree(card: HTMLElement): boolean {
  const photo = card.querySelector("img");

  return (
    !isOutOfSight(card) &&
    !!photo?.complete &&
    photo.naturalWidth > 0 &&
    isFullyInView(card) &&
    !card.matches(":hover, :active, :focus-visible") &&
    card.getAnimations().every(({ playState }) => playState === "finished")
  );
}

function play(
  card: HTMLElement,
  move: Move,
  options?: KeyframeAnimationOptions,
) {
  const target = move.isInside ? card.querySelector("img") : card;
  const { keyframes, duration } = move;
  // Animations made here take no CSS variables, so their value is read.
  const easing =
    getComputedStyle(card).getPropertyValue(move.easing).trim() || move.easing;

  return target?.animate(keyframes, { duration, easing, ...options });
}

/**
 * Moves the photos of the wall: each one arrives in its own way the first time
 * it is seen, and later one of them, at random, makes a small gesture. The
 * server output is the finished wall, so nothing waits for this to be usable.
 */
export function useWallMotion(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const cards = [
      ...(list.current?.querySelectorAll<HTMLElement>("button") ?? []),
    ];
    const reduced = isReduced();
    const waiting = new Map<Element, Animation>();
    const listeners = new AbortController();
    const { signal } = listeners;

    cards.forEach((card, index) => {
      const slot = card.parentElement;
      const move = reduced ? FADE : ENTRANCES[index % ENTRANCES.length];

      // What is already on screen, or was passed by, stays as it is.
      if (!slot || !move || card.getBoundingClientRect().top < innerHeight) {
        return;
      }

      // Paused, it holds its first frame.
      const entrance = play(card, move, { fill: "backwards" });

      if (entrance) {
        entrance.pause();
        waiting.set(slot, entrance);
      }
    });

    // The place of each card is watched, as the card itself is moved.
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter(({ isIntersecting }) => isIntersecting)
          .forEach(({ target }, order) => {
            const entrance = waiting.get(target);

            entrance?.effect?.updateTiming({ delay: order * STAGGER_MS });
            entrance?.play();
            waiting.delete(target);
            observer.unobserve(target);
          });
      },
      { threshold: ENTER_SHARE },
    );

    waiting.forEach((_, slot) => observer.observe(slot));

    const finishAll = () => {
      waiting.forEach((entrance) => entrance.cancel());
      waiting.clear();
    };

    window.addEventListener("beforeprint", finishAll, { signal });
    // A focused photo is never hidden.
    list.current?.addEventListener(
      "focusin",
      ({ target }) => {
        const card = cards.find((item) => item === target);

        if (card?.parentElement) {
          waiting.delete(card.parentElement);
          card
            .getAnimations()
            .filter((animation) => !(animation instanceof CSSTransition))
            .forEach((animation) => animation.cancel());
        }
      },
      { signal },
    );

    let timer: number | undefined;
    let last: HTMLElement | undefined;

    const rest = () => {
      const { min, max } = REST_MS;

      timer = window.setTimeout(gesture, min + Math.random() * (max - min));
    };

    function gesture() {
      const card = pickRandom(
        cards.filter((item) => item !== last && isFree(item)),
      );
      const move = pickRandom(GESTURES);

      if (card && move) {
        last = card;
        play(card, move);
      }

      rest();
    }

    if (!reduced) {
      rest();
    }

    return () => {
      window.clearTimeout(timer);
      listeners.abort();
      observer.disconnect();
      finishAll();
    };
  }, [list]);
}
