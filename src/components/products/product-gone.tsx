"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  defaultLocale,
  isLocale,
  type Locale,
  localePath,
  PAGES,
} from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";

type Texts = Pick<Dictionary["catalog"], "gone" | "goneText" | "back">;

/** For a product that was withdrawn, or a wrong address. */
export function ProductGone({ texts }: { texts: Record<Locale, Texts> }) {
  const [, start = ""] = usePathname().split("/");
  const locale = isLocale(start) ? start : defaultLocale;
  const { gone, goneText, back } = texts[locale];

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-3xl">{gone}</h1>
      <p className="text-lg text-muted-foreground">{goneText}</p>
      <Button asChild className="mt-2">
        <Link href={localePath(locale, PAGES.catalog)}>{back}</Link>
      </Button>
    </div>
  );
}
