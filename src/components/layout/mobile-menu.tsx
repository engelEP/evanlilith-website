"use client";

import { MenuIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { PageLink } from "@/components/common/page-link";
import { Sparkle } from "@/components/common/sparkle";
import { Sticker } from "@/components/common/sticker";
import { useCloseOnLink } from "@/components/common/use-close-on-link";
import { CollectionNail } from "@/components/layout/collection-nail";
import { CHIP_NAIL, NailChip } from "@/components/layout/nail-chip";
import { SectionNail } from "@/components/layout/section-nail";
import { useCurrentSection } from "@/components/layout/use-current-section";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DESKTOP_QUERY } from "@/constants";
import type { NavLink, NavPage } from "@/types";

interface MobileMenuProps {
  labels: {
    open: string;
    close: string;
    title: string;
    navigation: string;
  };
  pages: readonly NavPage[];
  action: NavLink;
  /** Server-rendered extras shown below the links. */
  children?: ReactNode;
}

export function MobileMenu({
  labels,
  pages,
  action,
  children,
}: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const { handleClick, handleCloseAutoFocus } = useCloseOnLink(() =>
    setOpen(false),
  );
  const current = useCurrentSection(
    pages.flatMap(({ sections }) => sections.map(({ href }) => href)),
  );

  // The menu belongs to the narrow layout: its trigger is gone on desktop.
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const handleChange = () => {
      if (desktop.matches) {
        setOpen(false);
      }
    };

    desktop.addEventListener("change", handleChange);

    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="bg-brand">
          <MenuIcon aria-hidden />
          <span className="sr-only">{labels.open}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        closeLabel={labels.close}
        aria-describedby={undefined}
        onClick={handleClick}
        onCloseAutoFocus={handleCloseAutoFocus}
        className="w-full bubble border-0 bg-brand sm:max-w-none"
      >
        <SheetHeader className="px-6 pt-5">
          <SheetTitle className="flex items-center gap-2 font-heading text-lg font-medium">
            <Sparkle className="size-4" />
            {labels.title}
          </SheetTitle>
        </SheetHeader>
        {/*
         * Scrolls below the title, so the close button stays in reach. The
         * top padding leaves room for focus rings.
         */}
        <div className="-mt-2 flex min-h-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto px-6 pt-2 pb-6">
          <nav aria-label={labels.navigation}>
            <ul className="flex flex-col gap-6">
              {pages.map((page) => (
                <li key={page.href} data-menu-item>
                  <PageLink
                    href={page.href}
                    aria-current={page.isCurrent ? "page" : undefined}
                    className="inline-flex min-h-13 pressable items-center gap-3 rounded-md font-heading text-4xl font-medium"
                  >
                    {page.label}
                    {page.isCurrent ? <Sparkle className="size-5" /> : null}
                  </PageLink>
                  {page.sections.length > 0 ? (
                    <ul className="mt-2 grid gap-2 min-[22rem]:grid-cols-2 sm:grid-cols-3">
                      {page.sections.map((section) => (
                        <li
                          key={section.href}
                          className="min-[22rem]:last:odd:col-span-2"
                        >
                          <NailChip
                            href={section.href}
                            aria-current={
                              section.href === current ? "location" : undefined
                            }
                            className="pr-2"
                          >
                            <SectionNail
                              id={section.id}
                              className={CHIP_NAIL}
                            />
                            {section.label}
                          </NailChip>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {page.collections.length > 0 ? (
                    // Runs to both edges of the screen and scrolls sideways.
                    <ul className="-mx-6 mt-2 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 pb-2">
                      {page.collections.map((collection) => (
                        <li
                          key={collection.id}
                          className="w-25 shrink-0 snap-start"
                        >
                          <Sticker asChild>
                            <PageLink
                              href={collection.href}
                              className="flex h-full pressable flex-col items-center gap-2 rounded-2xl bg-background px-2 pt-3 pb-2.5 text-center text-sm leading-tight font-semibold hover:bg-trim"
                            >
                              <CollectionNail
                                image={collection.image}
                                className="h-18 w-12.5 border-2"
                              />
                              <span className="max-w-full wrap-break-word hyphens-auto">
                                {collection.label}
                              </span>
                            </PageLink>
                          </Sticker>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </nav>
          <div data-menu-footer className="mt-auto flex items-center gap-3">
            <Button asChild size="lg" className="flex-1">
              <a href={action.href}>{action.label}</a>
            </Button>
            {children}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
