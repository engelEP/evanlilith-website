import { ProductDetail } from "@/components/products/product-detail";
import { ProductDetailDialog } from "@/components/products/product-detail-dialog";
import { EXTERNAL_LINK_PROPS } from "@/constants";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatPrice } from "@/lib/format-price";
import { formatTemplate } from "@/lib/format-template";
import type { ProductListing } from "@/types";

export type ProductLabels = Pick<
  Dictionary["products"],
  "inquire" | "inquireLabel" | "openDetail" | "closeDetail" | "collectionLabel"
> &
  Pick<Dictionary["contact"], "opensInNewTab">;

export function productLabels({
  products,
  contact,
}: Dictionary): ProductLabels {
  return {
    inquire: products.inquire,
    inquireLabel: products.inquireLabel,
    openDetail: products.openDetail,
    closeDetail: products.closeDetail,
    collectionLabel: products.collectionLabel,
    opensInNewTab: contact.opensInNewTab,
  };
}

interface ProductDialogProps {
  listing: ProductListing;
  locale: Locale;
  labels: ProductLabels;
}

/** Attributes of the link that asks about a product. */
export function inquiryLinkProps(
  { product, inquiryHref }: ProductListing,
  labels: ProductLabels,
) {
  // Absolute URLs leave the site; the contact section does not parse as one.
  const isExternal = URL.canParse(inquiryHref);
  const name = formatTemplate(labels.inquireLabel, { name: product.name });

  return {
    href: inquiryHref,
    "aria-label": isExternal ? `${name} (${labels.opensInNewTab})` : name,
    ...(isExternal && EXTERNAL_LINK_PROPS),
  };
}

/** The name of a product, which makes its whole card open the detail. */
export function ProductDialog({ listing, locale, labels }: ProductDialogProps) {
  const { product, collectionName } = listing;

  return (
    <ProductDetailDialog
      triggerLabel={formatTemplate(labels.openDetail, { name: product.name })}
      closeLabel={labels.closeDetail}
      trigger={product.name}
    >
      <ProductDetail
        name={product.name}
        description={product.description}
        image={product.image}
        collectionLabel={labels.collectionLabel}
        collectionName={collectionName}
        price={product.price && formatPrice(product.price, locale)}
        inquireText={labels.inquire}
        inquiryLink={inquiryLinkProps(listing, labels)}
      />
    </ProductDetailDialog>
  );
}
