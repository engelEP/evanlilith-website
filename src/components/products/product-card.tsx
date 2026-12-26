import { CardImage } from "@/components/products/card-image";
import { ProductDetail } from "@/components/products/product-detail";
import { ProductDetailDialog } from "@/components/products/product-detail-dialog";
import { EXTERNAL_LINK_PROPS } from "@/constants";
import type { Locale } from "@/i18n/config";
import { formatTemplate } from "@/lib/format-template";
import type { Price, Product } from "@/types";

interface ProductCardLabels {
  inquire: string;
  /** Template with `{name}`. */
  inquireLabel: string;
  opensInNewTab: string;
  /** Template with `{name}`. */
  openDetail: string;
  closeDetail: string;
  collectionLabel: string;
}

interface ProductCardProps {
  product: Product;
  inquiryHref: string;
  collectionName?: string;
  locale: Locale;
  labels: ProductCardLabels;
}

function formatPrice({ amount, currency }: Price, locale: Locale): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

export function ProductCard({
  product,
  inquiryHref,
  collectionName,
  locale,
  labels,
}: ProductCardProps) {
  // Absolute URLs leave the site; the contact anchor does not parse as one.
  const isExternal = URL.canParse(inquiryHref);
  const inquiryName = formatTemplate(labels.inquireLabel, {
    name: product.name,
  });

  const price = product.price ? formatPrice(product.price, locale) : undefined;
  const inquiryLink = {
    href: inquiryHref,
    "aria-label": isExternal
      ? `${inquiryName} (${labels.opensInNewTab})`
      : inquiryName,
    ...(isExternal && EXTERNAL_LINK_PROPS),
  };

  return (
    <article className="group relative flex h-full pressable-card flex-col">
      <CardImage
        image={product.image}
        imageClassName="transition-[scale] duration-250 motion-safe:group-hover:scale-103"
      />
      <h3 className="mt-4 text-xl transition-colors group-hover:text-link">
        <ProductDetailDialog
          triggerLabel={formatTemplate(labels.openDetail, {
            name: product.name,
          })}
          closeLabel={labels.closeDetail}
          trigger={product.name}
        >
          <ProductDetail
            name={product.name}
            description={product.description}
            image={product.image}
            collectionLabel={labels.collectionLabel}
            collectionName={collectionName}
            price={price}
            inquireText={labels.inquire}
            inquiryLink={inquiryLink}
          />
        </ProductDetailDialog>
      </h3>
      <p className="mt-1 text-muted-foreground">{product.description}</p>
      {price ? <p className="mt-2 font-semibold">{price}</p> : null}
      {/* Above the stretched card button, so it works on its own. */}
      <a
        {...inquiryLink}
        className="link-underline relative z-10 mt-auto inline-flex min-h-11 items-center self-start rounded-sm font-semibold text-link"
      >
        {labels.inquire}
      </a>
    </article>
  );
}
