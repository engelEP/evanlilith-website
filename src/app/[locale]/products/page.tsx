import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductCatalog } from "@/components/catalog/product-catalog";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { productLabels } from "@/components/products/product-dialog";
import { MAIN_CONTENT_ID, SECTION_IDS } from "@/constants";
import { getCategories } from "@/data/categories";
import { getCatalogPage } from "@/data/products";
import { getSiteSettings } from "@/data/settings";
import { isLocale, PAGES } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { buildContactChannels } from "@/lib/contact";
import { pageMetadata } from "@/lib/page-metadata";
import { toProductListings } from "@/lib/product-listings";
import { sectionHref } from "@/lib/sections";
import { cn } from "@/lib/utils";

type CatalogPageProps = PageProps<"/[locale]/products">;

export async function generateMetadata({
  params,
}: CatalogPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const { catalog, meta } = getDictionary(locale);

  return pageMetadata(locale, PAGES.catalog, {
    title: catalog.metaTitle,
    description: catalog.metaDescription,
    shareImageAlt: meta.shareImageAlt,
  });
}

/** Static like the home page, with the first products in the document. */
export default async function CatalogPage({ params }: CatalogPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const [{ products, nextCursor }, categories, settings] = await Promise.all([
    getCatalogPage(locale),
    getCategories(locale),
    getSiteSettings(locale),
  ]);
  const dictionary = getDictionary(locale);
  const { catalog } = dictionary;
  const items = toProductListings(products, {
    inquiryMessage: dictionary.products.inquiryMessage,
    categories,
    whatsappNumber: settings.contact.whatsappNumber,
    contactHref: sectionHref(SECTION_IDS.contact, locale, PAGES.catalog),
  });

  return (
    <>
      <Navbar locale={locale} page={PAGES.catalog} dictionary={dictionary} />
      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className={cn(PAGE_CONTAINER, "min-h-dvh py-12 outline-none lg:py-16")}
      >
        <h1 className="text-[clamp(2.5rem,1.6rem+3.4vw,4.5rem)] leading-[1.05]">
          {catalog.title}
        </h1>
        <p className="mt-3 mb-8 text-lg text-muted-foreground lg:mb-10">
          {catalog.description}
        </p>
        <ProductCatalog
          first={{ items, nextCursor }}
          collections={categories.map(({ id, name }) => ({ id, name }))}
          locale={locale}
          labels={catalog}
          productLabels={productLabels(dictionary)}
        />
      </main>
      <Footer
        locale={locale}
        page={PAGES.catalog}
        dictionary={dictionary}
        channels={buildContactChannels(settings.contact)}
      />
    </>
  );
}
