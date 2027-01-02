"use client";

import Link from "next/link";
import { type ComponentProps, useState } from "react";

import { lastQuery } from "@/components/catalog/use-catalog-pages";
import type { Locale } from "@/i18n/config";
import { collectionHref } from "@/lib/collection-href";

interface CatalogBackLinkProps extends Omit<
  ComponentProps<typeof Link>,
  "href"
> {
  locale: Locale;
}

/** Back to the catalog, with the collection the visitor was looking at. */
export function CatalogBackLink({ locale, ...props }: CatalogBackLinkProps) {
  const [href] = useState(() =>
    collectionHref(locale, lastQuery(locale).collection),
  );

  return <Link href={href} {...props} />;
}
