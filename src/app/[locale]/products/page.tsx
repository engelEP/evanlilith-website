import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductCatalog } from "@/components/catalog/product-catalog";
import { getCategories } from "@/data/categories";
import { getCatalogPage } from "@/data/products";
import { isLocale, PAGES } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/page-metadata";

type CatalogPageProps = PageProps<"/[locale]/products">;

/** Any other language is an unknown address. */
export const dynamicParams = false;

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

  const [first, categories] = await Promise.all([
    getCatalogPage(locale),
    getCategories(locale),
  ]);
  const { catalog } = getDictionary(locale);

  return (
    <>
      <h1 className="text-[clamp(2.5rem,1.6rem+3.4vw,4.5rem)] leading-[1.05]">
        {catalog.title}
      </h1>
      <p className="mt-3 mb-8 text-lg text-muted-foreground lg:mb-10">
        {catalog.description}
      </p>
      <ProductCatalog
        first={first}
        collections={categories.map(({ id, name }) => ({ id, name }))}
        locale={locale}
        labels={catalog}
      />
    </>
  );
}
