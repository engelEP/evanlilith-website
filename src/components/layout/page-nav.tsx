"use client";

import { ArrowRightIcon, ChevronDownIcon } from "lucide-react";
import { type FocusEvent, type KeyboardEvent, useId, useState } from "react";

import { PageLink } from "@/components/common/page-link";
import { Sparkle } from "@/components/common/sparkle";
import { Sticker } from "@/components/common/sticker";
import { CollectionNail } from "@/components/layout/collection-nail";
import { SectionNail } from "@/components/layout/section-nail";
import { useCurrentSection } from "@/components/layout/use-current-section";
import { Button } from "@/components/ui/button";
import { PANEL_GROUNDS } from "@/lib/class-names";
import { cn } from "@/lib/utils";
import type { NavPage } from "@/types";

/** The polish grows behind the page being pointed at, and stays on this one. */
const PILL =
  "relative isolate flex items-center before:absolute before:inset-0 before:-z-10 before:rounded-full before:bg-trim before:opacity-0 before:transition-[scale,opacity] before:duration-250 hover:before:opacity-100 data-[current]:before:bg-brand data-[current]:before:opacity-100 motion-safe:not-data-[current]:before:scale-75 motion-safe:hover:before:scale-100";

/* Lengths of the nails of a hand, from the little finger to the thumb. */
const FINGERS = ["h-20", "h-24", "h-27", "h-24", "h-19"] as const;

/** A page with its submenu. */
const ITEM_SELECTOR = "[data-page-item]";

/**
 * Whether the pointer still rests on a page name that was followed. Outside the
 * component, as the page that opens has a navigation of its own.
 */
let isFollowed = false;

/** Keeps the submenu from covering the new page until the pointer moves away. */
function holdSubmenus() {
  isFollowed = true;

  const release = ({ target }: PointerEvent) => {
    if (!(target instanceof Element && target.closest(ITEM_SELECTOR))) {
      isFollowed = false;
      document.removeEventListener("pointerover", release);
    }
  };

  document.addEventListener("pointerover", release);
}

interface PageNavProps {
  label: string;
  /** Link to every product, below the collections. */
  allLabel: string;
  pages: readonly NavPage[];
  className?: string;
}

/** Desktop navigation: the pages, and what each one holds in a submenu. */
export function PageNav({ label, allLabel, pages, className }: PageNavProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-2">
        {pages.map((page) => (
          <PageItem key={page.href} page={page} allLabel={allLabel} />
        ))}
      </ul>
    </nav>
  );
}

function PageItem({ page, allLabel }: { page: NavPage; allLabel: string }) {
  const { href, label, isCurrent, submenuLabel, sections, collections } = page;
  const [open, setOpen] = useState(false);
  // The photos are asked for the first time it opens, not in every visit.
  const [wasOpened, setWasOpened] = useState(false);
  const submenuId = useId();
  const current = useCurrentSection(sections.map((section) => section.href));
  const hasSubmenu = sections.length > 0 || collections.length > 0;
  const close = () => setOpen(false);
  const show = () => {
    setOpen(true);
    setWasOpened(true);
  };
  const link = (
    <PageLink
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      onClick={() => {
        close();
        holdSubmenus();
      }}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full pl-5 font-heading text-lg font-medium",
        hasSubmenu ? "pr-0.5" : "pr-5",
      )}
    >
      {isCurrent ? <Sparkle className="size-3" /> : null}
      {label}
    </PageLink>
  );

  if (!hasSubmenu) {
    return <li className={PILL}>{link}</li>;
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
      data-page-item
      data-current={isCurrent || undefined}
      className={PILL}
      // A finger also "enters", right before its press opens or closes it.
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && !isFollowed) {
          show();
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

          if (isMouse || !open) {
            show();
          } else {
            close();
          }
        }}
        className="inline-flex size-11 pressable cursor-pointer items-center justify-center rounded-full hover:bg-background"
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
        data-submenu={open ? "open" : "closed"}
        className={cn(
          "absolute top-full left-1/2 -translate-x-1/2 pt-5 transition-[opacity,translate,visibility] duration-200",
          !open &&
            "invisible opacity-0 duration-120 motion-safe:-translate-y-2",
        )}
      >
        <Sticker raised className="rounded-card bg-background p-4">
          {sections.length > 0 ? (
            <ul className="flex items-end gap-1">
              {sections.map((section, index) => (
                <li key={section.href}>
                  <a
                    href={section.href}
                    aria-current={
                      section.href === current ? "location" : undefined
                    }
                    onClick={close}
                    className="group/nail flex w-31 flex-col items-center gap-3 rounded-2xl px-1 pt-4 pb-2.5 text-center font-heading font-medium transition-colors hover:bg-trim aria-[current]:not-hover:bg-secondary"
                  >
                    <span data-submenu-item>
                      <SectionNail
                        id={section.id}
                        className={cn(
                          "w-15 border-3 transition-[translate,rotate] duration-250 motion-safe:group-hover/nail:-translate-y-1.5 motion-safe:group-hover/nail:-rotate-6",
                          FINGERS[index % FINGERS.length],
                        )}
                      />
                    </span>
                    <span className="flex items-center gap-1">
                      {section.href === current ? (
                        <Sparkle className="size-2.5" />
                      ) : null}
                      {section.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {collections.length > 0 ? (
            <div className="w-128">
              <ul className="grid grid-cols-2 gap-2">
                {collections.map((collection) => (
                  <li key={collection.id}>
                    <PageLink
                      href={collection.href}
                      onClick={close}
                      className={cn(
                        "group/nail relative flex h-full items-center gap-3 rounded-2xl border-2 border-transparent px-4 py-3 font-heading text-lg leading-tight font-medium transition-[background-color]",
                        PANEL_GROUNDS[collection.theme],
                        "hover:bg-trim",
                      )}
                    >
                      <span data-submenu-item>
                        <CollectionNail
                          image={wasOpened ? collection.image : undefined}
                          className="h-16 w-11 border-2 transition-[rotate] duration-250 motion-safe:group-hover/nail:rotate-12"
                        />
                      </span>
                      <span className="min-w-0 wrap-break-word hyphens-auto">
                        {collection.label}
                      </span>
                    </PageLink>
                  </li>
                ))}
              </ul>
              <Button asChild className="group/all mt-3 w-full">
                <PageLink href={href} onClick={close}>
                  {allLabel}
                  <ArrowRightIcon
                    aria-hidden
                    className="transition-[translate] motion-safe:group-hover/all:translate-x-0.5"
                  />
                </PageLink>
              </Button>
            </div>
          ) : null}
        </Sticker>
      </div>
    </li>
  );
}
