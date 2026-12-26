"use client";

import { MenuIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useCloseOnLink } from "@/components/common/use-close-on-link";
import type { NavLink } from "@/components/layout/section-nav";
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

interface MobileMenuProps {
  labels: {
    open: string;
    close: string;
    title: string;
    navigation: string;
  };
  links: readonly NavLink[];
  action: NavLink;
  /** Server-rendered extras shown below the links. */
  children?: ReactNode;
}

export function MobileMenu({
  labels,
  links,
  action,
  children,
}: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const { handleClick, handleCloseAutoFocus } = useCloseOnLink(() =>
    setOpen(false),
  );
  const current = useCurrentSection(links.map((link) => link.href));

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
              {links.map((link) => (
                <li key={link.href} data-menu-item>
                  <a
                    href={link.href}
                    aria-current={
                      link.href === current ? "location" : undefined
                    }
                    className="group/item flex min-h-13 pressable items-center justify-between rounded-md text-lg font-medium aria-[current=location]:text-link"
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className="size-2 rounded-full bg-link opacity-0 group-aria-[current=location]/item:opacity-100"
                    />
                  </a>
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
