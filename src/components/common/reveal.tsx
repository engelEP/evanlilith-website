"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { hashTarget } from "@/lib/sections";

/** Entrances styled in `globals.css`, one per section. */
type RevealKind =
  "products" | "fan" | "strip" | "photo" | "sentence" | "orbit" | "nails";

/** Entering higher than this share of the screen means the visitor jumped. */
const JUMP_LINE = 0.5;
/** Everything above the screen counts as seen, so jumping over is reported. */
const ROOT_MARGIN = "100000px 0px 0px 0px";
/**
 * How much of the content, or of the screen for tall content, has to be in view
 * before it enters. Sooner, the entrance would play below the fold.
 */
const VISIBLE_SHARE = 0.4;
/** Fine steps, so content taller than the screen still reports progress. */
const THRESHOLDS = [0, 0.1, 0.2, 0.3, VISIBLE_SHARE];

interface RevealProps {
  kind: RevealKind;
  className?: string;
  children: ReactNode;
}

/**
 * One-shot entrance on scroll. The server output is the finished content: only
 * what is still below the screen is set to wait (`data-reveal-state`), and
 * anything reached by a jump, focus or printing is shown finished.
 */
export function Reveal({ kind, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    /** Whether going to `hash` lands on this content or beyond it. */
    const isReachedBy = (hash: string) => {
      const target = hashTarget(hash);

      return (
        !!target &&
        (target.contains(node) ||
          !!(
            node.compareDocumentPosition(target) &
            Node.DOCUMENT_POSITION_FOLLOWING
          ))
      );
    };

    if (
      node.getBoundingClientRect().top < window.innerHeight ||
      isReachedBy(window.location.hash)
    ) {
      return;
    }

    const listeners = new AbortController();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          !entry?.isIntersecting ||
          (entry.intersectionRatio < VISIBLE_SHARE &&
            entry.intersectionRect.height < window.innerHeight * VISIBLE_SHARE)
        ) {
          return;
        }

        if (entry.boundingClientRect.top < window.innerHeight * JUMP_LINE) {
          finish();
        } else {
          node.dataset.revealState = "shown";
          stop();
        }
      },
      { rootMargin: ROOT_MARGIN, threshold: THRESHOLDS },
    );

    function stop() {
      observer.disconnect();
      listeners.abort();
    }

    function finish() {
      delete node?.dataset.revealState;
      stop();
    }

    const { signal } = listeners;

    // Before the browser scrolls, so nothing animates while being passed by.
    document.addEventListener(
      "click",
      ({ target }) => {
        const link = target instanceof Element ? target.closest("a") : null;

        if (isReachedBy(link?.getAttribute("href") ?? "")) {
          finish();
        }
      },
      { capture: true, signal },
    );
    window.addEventListener(
      "hashchange",
      () => {
        if (isReachedBy(window.location.hash)) {
          finish();
        }
      },
      { signal },
    );
    // Jumping to the end passes by everything, even when it scrolls smoothly.
    window.addEventListener(
      "keydown",
      ({ key }) => {
        if (key === "End") {
          finish();
        }
      },
      { capture: true, signal },
    );
    window.addEventListener("beforeprint", finish, { signal });
    node.addEventListener("focusin", finish, { signal });

    node.dataset.revealState = "waiting";
    observer.observe(node);

    return finish;
  }, []);

  return (
    <div ref={ref} data-reveal={kind} className={className}>
      {children}
    </div>
  );
}
