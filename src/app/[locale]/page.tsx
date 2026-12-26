import { notFound } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AboutSection } from "@/components/sections/about-section";
import { CollectionsSection } from "@/components/sections/collections-section";
import { ContactSection } from "@/components/sections/contact-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { HeroSection } from "@/components/sections/hero-section";
import { ProductsSection } from "@/components/sections/products-section";
import { env } from "@/config/env";
import { MAIN_CONTENT_ID, PAGE_END_ID } from "@/constants";
import { getCategories } from "@/data/categories";
import { getGalleryItems, getHeroImage, getProcessImage } from "@/data/gallery";
import { getFeaturedProducts } from "@/data/products";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildContactChannels, buildProductInquiryHref } from "@/lib/contact";
import { formatTemplate } from "@/lib/format-template";
import type { ProductListing } from "@/types";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const channels = buildContactChannels(env);
  const [products, categories, gallery] = await Promise.all([
    getFeaturedProducts(locale),
    getCategories(locale),
    getGalleryItems(locale),
  ]);
  const productItems: ProductListing[] = products.map((product) => ({
    product,
    collectionName: categories.find(({ id }) => id === product.category)?.name,
    inquiryHref: buildProductInquiryHref(
      env.whatsappNumber,
      formatTemplate(dictionary.products.inquiryMessage, {
        name: product.name,
      }),
    ),
  }));

  return (
    <>
      <Navbar locale={locale} dictionary={dictionary} />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="outline-none">
        <HeroSection dictionary={dictionary} image={getHeroImage(locale)} />
        <ProductsSection
          dictionary={dictionary}
          locale={locale}
          items={productItems}
        />
        <CollectionsSection dictionary={dictionary} categories={categories} />
        <GallerySection dictionary={dictionary} items={gallery} />
        <AboutSection
          dictionary={dictionary.about}
          image={getProcessImage(locale)}
        />
        <ContactSection dictionary={dictionary.contact} channels={channels} />
      </main>
      <Footer dictionary={dictionary} channels={channels} />
      {/* Watched by the navigation to know the page is scrolled to its end. */}
      <div id={PAGE_END_ID} aria-hidden className="-mt-px h-px" />
    </>
  );
}
