"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Sticky header that separates itself from the page once it scrolls. */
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
      <header
        className={cn(
          "sticky top-0 z-40 h-(--navbar-height) border-b border-transparent bg-background transition-[border-color,box-shadow] duration-200",
          scrolled &&
            "border-border shadow-[0_8px_24px_-18px_var(--foreground)]",
        )}
      >
        {children}
      </header>
    </>
  );
}
