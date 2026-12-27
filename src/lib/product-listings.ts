import { buildProductInquiryHref } from "@/lib/contact";
import { formatTemplate } from "@/lib/format-template";
import type { Category, Product, ProductListing } from "@/types";

interface ListingContext {
  /** Template with `{name}`. */
  inquiryMessage: string;
  categories: readonly Category[];
  whatsappNumber: string | undefined;
  /** Where to ask without a WhatsApp number. */
  contactHref: string;
}

/** Each product with the name of its collection and where to ask about it. */
export function toProductListings(
  products: readonly Product[],
  { inquiryMessage, categories, whatsappNumber, contactHref }: ListingContext,
): ProductListing[] {
  return products.map((product) => ({
    product,
    collectionName: categories.find(({ id }) => id === product.category)?.name,
    inquiryHref: buildProductInquiryHref(
      whatsappNumber,
      formatTemplate(inquiryMessage, { name: product.name }),
      contactHref,
    ),
  }));
}
