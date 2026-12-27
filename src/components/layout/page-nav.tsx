"use client";

import { ChevronDownIcon } from "lucide-react";
import { type FocusEvent, type KeyboardEvent, useId, useState } from "react";

import { PageLink } from "@/components/common/page-link";
import { useCurrentSection } from "@/components/layout/use-current-section";
import { cn } from "@/lib/utils";
import type { NavPage } from "@/types";

interface PageNavProps {
  label: string;
  /** Template with `{name}`. */
  submenuLabel: string;
  pages: readonly NavPage[];
  className?: string;
}

/** Desktop navigation: the pages, and the sections of each in a submenu. */
export function PageNav({
  label,
  submenuLabel,
  pages,
  className,
}: PageNavProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-8">
        {pages.map((page) => (
          <PageItem key={page.href} page={page} submenuLabel={submenuLabel} />
        ))}
      </ul>
    </nav>
  );
}

function PageItem({
  page: { href, label, isCurrent, sections },
  submenuLabel,
}: {
  page: NavPage;
  submenuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const submenuId = useId();
  const current = useCurrentSection(sections.map((section) => section.href));
  const close = () => setOpen(false);
  const link = (
    <PageLink
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className="link-underline inline-flex min-h-11 items-center rounded-md font-medium"
    >
      {label}
    </PageLink>
  );

  if (sections.length === 0) {
    return <li>{link}</li>;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    if (event.key === "Escape" && open) {
      close();
      event.currentTarget.querySelector("button")?.focus();
    }
  }

  function handleBlur(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      close();
    }
  }

  return (
    <li
      className="relative flex items-center"
      // A finger also "enters", right before its press opens or closes it.
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setOpen(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") {
          close();
        }
      }}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      {link}
      <button
        type="button"
        aria-label={submenuLabel}
        aria-expanded={open}
        aria-controls={submenuId}
        onClick={(event) => {
          // With a mouse it is already open: only keys and fingers toggle it.
          const isMouse =
            "pointerType" in event.nativeEvent &&
            event.nativeEvent.pointerType === "mouse";

          setOpen(isMouse || !open);
        }}
        className="inline-flex size-11 pressable cursor-pointer items-center justify-center rounded-full"
      >
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "size-4 transition-[rotate] duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      {/* The padding joins it to its page, so the pointer never leaves. */}
      <div
        id={submenuId}
        className={cn(
          "absolute top-full -left-4 pt-2 transition-[opacity,translate,visibility] duration-150",
          !open && "invisible opacity-0 motion-safe:-translate-y-1",
        )}
      >
        <ul className="min-w-52 rounded-2xl border bg-background p-2 shadow-[0_16px_40px_-20px_var(--foreground)]">
          {sections.map((section) => (
            <li key={section.href}>
              <a
                href={section.href}
                aria-current={section.href === current ? "location" : undefined}
                onClick={close}
                className="flex min-h-11 items-center rounded-xl px-3 font-medium hover:bg-muted aria-[current]:text-link"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
