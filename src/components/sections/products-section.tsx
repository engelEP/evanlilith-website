import { ContentCarousel } from "@/components/common/content-carousel";
import { Reveal } from "@/components/common/reveal";
import { Section } from "@/components/common/section";
import { ProductCard } from "@/components/products/product-card";
import { SECTION_IDS } from "@/constants";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import type { ProductListing } from "@/types";

interface ProductsSectionProps {
  dictionary: Dictionary;
  locale: Locale;
  items: ProductListing[];
}

export function ProductsSection({
  dictionary,
  locale,
  items,
}: ProductsSectionProps) {
  const { products, carousel, contact } = dictionary;
  const labels = {
    inquire: products.inquire,
    inquireLabel: products.inquireLabel,
    opensInNewTab: contact.opensInNewTab,
    openDetail: products.openDetail,
    closeDetail: products.closeDetail,
    collectionLabel: products.collectionLabel,
  };

  return (
    <Section
      id={SECTION_IDS.products}
      title={products.title}
      description={products.description}
      className="bg-background"
    >
      <Reveal kind="products">
        <ContentCarousel
          label={carousel.productsLabel}
          labels={carousel}
          itemClassName="basis-[78%] sm:basis-[45%] lg:basis-1/4"
        >
          {items.map(({ product, inquiryHref, collectionName }) => (
            <ProductCard
              key={product.id}
              product={product}
              inquiryHref={inquiryHref}
              collectionName={collectionName}
              locale={locale}
              labels={labels}
            />
          ))}
        </ContentCarousel>
      </Reveal>
    </Section>
  );
}
