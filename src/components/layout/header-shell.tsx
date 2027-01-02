"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Sticker } from "@/components/common/sticker";

/**
 * Sticky bar that floats over the page like a sticker, and lifts once the page
 * scrolls. Only the bar takes presses, not the space around it.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  // A pixel at the top of the page: once it leaves the screen, we scrolled.
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setScrolled(entry?.isIntersecting === false);
    });

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinelRef} aria-hidden className="absolute top-0 h-px w-px" />
      <header className="pointer-events-none sticky top-0 z-40 h-(--navbar-height) px-2.5 py-2 sm:px-4 lg:px-8 lg:py-2.5">
        <Sticker
          raised={scrolled}
          className="pointer-events-auto mx-auto flex h-full max-w-6xl items-center justify-between gap-2 rounded-full bg-background pr-1.5 pl-4 sm:gap-3 lg:pr-3 lg:pl-7"
        >
          {children}
        </Sticker>
      </header>
    </>
  );
}
