import { ArrowLeftIcon } from "lucide-react";

import { CatalogBackLink } from "@/components/catalog/catalog-back-link";
import { ContainedImage } from "@/components/common/contained-image";
import {
  inquiryLinkProps,
  type ProductLabels,
} from "@/components/products/product-dialog";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { ProductListing } from "@/types";

/* Shared with the skeleton of the page, so nothing moves. */
export const PRODUCT_LAYOUT =
  "grid gap-8 md:grid-cols-2 md:items-center md:gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16";
export const PRODUCT_PHOTO = "aspect-4/5 max-h-[80dvh] w-full rounded-card";

/** Widest the photo gets, in CSS pixels. */
const PHOTO_WIDTH = 640;

interface ProductViewProps {
  listing: ProductListing;
  locale: Locale;
  labels: ProductLabels;
  backLabel: string;
}

/** Everything about one product, on its own page. */
export function ProductView({
  listing,
  locale,
  labels,
  backLabel,
}: ProductViewProps) {
  const { product, collectionName } = listing;

  return (
    <>
      <CatalogBackLink
        locale={locale}
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-link hover:underline"
      >
        <ArrowLeftIcon aria-hidden className="size-5" />
        {backLabel}
      </CatalogBackLink>
      <article className={PRODUCT_LAYOUT}>
        <div
          className={cn(
            PRODUCT_PHOTO,
            "relative flex items-center justify-center overflow-hidden bg-muted",
          )}
        >
          <ContainedImage image={product.image} displayWidth={PHOTO_WIDTH} />
        </div>
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-[clamp(2.25rem,1.5rem+2.8vw,4rem)] leading-[1.05]">
            {product.name}
          </h1>
          {collectionName ? (
            <p className="rounded-full bg-muted px-4 py-1.5">
              {labels.collectionLabel}: {collectionName}
            </p>
          ) : null}
          <p className="max-w-prose text-lg">{product.description}</p>
          {product.price ? (
            <p className="text-2xl font-semibold">
              {formatPrice(product.price, locale)}
            </p>
          ) : null}
          <Button asChild size="lg" className="mt-2 w-full sm:w-auto">
            <a {...inquiryLinkProps(listing, labels)}>{labels.inquire}</a>
          </Button>
        </div>
      </article>
    </>
  );
}
