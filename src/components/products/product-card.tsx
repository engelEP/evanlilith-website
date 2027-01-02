import { CardImage } from "@/components/products/card-image";
import {
  inquiryLinkProps,
  ProductDialog,
  type ProductLabels,
} from "@/components/products/product-dialog";
import type { Locale } from "@/i18n/config";
import { formatPrice } from "@/lib/format-price";
import type { ProductListing } from "@/types";

interface ProductCardProps {
  listing: ProductListing;
  locale: Locale;
  labels: ProductLabels;
}

export function ProductCard({ listing, locale, labels }: ProductCardProps) {
  const { product } = listing;

  return (
    <article className="group relative flex h-full pressable-card flex-col">
      <CardImage
        image={product.image}
        imageClassName="transition-[scale] duration-250 motion-safe:group-hover:scale-103"
      />
      <h3 className="mt-4 text-xl transition-colors group-hover:text-link">
        <ProductDialog listing={listing} locale={locale} labels={labels} />
      </h3>
      {/* On phones the photo speaks, and the text is in the detail. */}
      <p className="mt-1 text-muted-foreground max-sm:hidden">
        {product.description}
      </p>
      {product.price ? (
        <p className="mt-2 font-semibold">
          {formatPrice(product.price, locale)}
        </p>
      ) : null}
      {/* Above the stretched card button, so it works on its own. */}
      <a
        {...inquiryLinkProps(listing, labels)}
        className="link-underline relative z-10 mt-auto inline-flex min-h-11 items-center self-start rounded-sm font-semibold text-link"
      >
        {labels.inquire}
      </a>
    </article>
  );
}
