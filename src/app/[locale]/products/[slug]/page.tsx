import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { productLabels } from "@/components/products/product-dialog";
import { ProductView } from "@/components/products/product-view";
import { SITE } from "@/config/site";
import { SECTION_IDS } from "@/constants";
import { getCategories } from "@/data/categories";
import { getProduct } from "@/data/products";
import { getSiteSettings } from "@/data/settings";
import { isLocale, type Locale, PAGES } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/page-metadata";
import { toProductListings } from "@/lib/product-listings";
import { sectionHref } from "@/lib/sections";
import type { Product } from "@/types";

type ProductPageProps = PageProps<"/[locale]/products/[slug]">;

/** Each one is generated on its first visit, and kept until it changes. */
export function generateStaticParams() {
  return [];
}

async function findProduct({
  params,
}: ProductPageProps): Promise<{ locale: Locale; product: Product }> {
  const { locale, slug } = await params;
  const product = isLocale(locale) ? await getProduct(locale, slug) : undefined;

  if (!isLocale(locale) || !product) {
    notFound();
  }

  return { locale, product };
}

export async function generateMetadata(
  props: ProductPageProps,
): Promise<Metadata> {
  const { locale, product } = await findProduct(props);

  return pageMetadata(locale, PAGES.catalog, {
    title: `${product.name} | ${SITE.fullName}`,
    description: product.description,
    shareImageAlt: product.image.alt,
    item: product.id,
    image: product.image,
  });
}

export default async function ProductPage(props: ProductPageProps) {
  const { locale, product } = await findProduct(props);
  const [categories, settings] = await Promise.all([
    getCategories(locale),
    getSiteSettings(locale),
  ]);
  const dictionary = getDictionary(locale);
  const listings = toProductListings([product], {
    inquiryMessage: dictionary.products.inquiryMessage,
    categories,
    whatsappNumber: settings.contact.whatsappNumber,
    contactHref: sectionHref(SECTION_IDS.contact, locale, PAGES.catalog),
  });

  return listings.map((listing) => (
    <ProductView
      key={listing.product.id}
      listing={listing}
      locale={locale}
      backLabel={dictionary.catalog.back}
      labels={productLabels(dictionary)}
    />
  ));
}
