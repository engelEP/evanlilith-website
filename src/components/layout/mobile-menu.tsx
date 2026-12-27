"use client";

import { MenuIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { PageLink } from "@/components/common/page-link";
import { useCloseOnLink } from "@/components/common/use-close-on-link";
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
        <Button variant="ghost" size="icon">
          <MenuIcon aria-hidden />
          <span className="sr-only">{labels.open}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        closeLabel={labels.close}
        aria-describedby={undefined}
        onClick={handleClick}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="font-heading text-2xl font-medium">
            {labels.title}
          </SheetTitle>
        </SheetHeader>
        {/*
         * Scrolls below the title, so the close button stays in reach. The
         * top padding leaves room for focus rings.
         */}
        <div className="-mt-2 flex min-h-0 flex-col gap-4 overflow-x-hidden overflow-y-auto pt-2">
          <nav aria-label={labels.navigation} className="px-6">
            <ul className="divide-y">
              {pages.map(({ href, label, isCurrent, sections }) => (
                <li key={href} data-menu-item className="py-1">
                  <PageLink
                    href={href}
                    aria-current={isCurrent ? "page" : undefined}
                    className="flex min-h-13 pressable items-center rounded-md font-heading text-xl font-medium aria-[current]:text-link"
                  >
                    {label}
                  </PageLink>
                  {sections.length > 0 ? (
                    <ul className="mb-2 border-l-2 pl-4">
                      {sections.map((section) => (
                        <li key={section.href}>
                          <a
                            href={section.href}
                            aria-current={
                              section.href === current ? "location" : undefined
                            }
                            className="group/item flex min-h-11 pressable items-center justify-between rounded-md aria-[current]:text-link"
                          >
                            {section.label}
                            <span
                              aria-hidden
                              className="size-2 rounded-full bg-link opacity-0 group-aria-[current]/item:opacity-100"
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </nav>
          <div
            data-menu-footer
            className="flex flex-col items-start gap-4 px-6 pb-6"
          >
            <Button asChild size="lg" className="w-full">
              <a href={action.href}>{action.label}</a>
            </Button>
            {children}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
