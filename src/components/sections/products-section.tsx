import Link from "next/link";

import { ContentCarousel } from "@/components/common/content-carousel";
import { Reveal } from "@/components/common/reveal";
import { Section } from "@/components/common/section";
import { ProductCard } from "@/components/products/product-card";
import { productLabels } from "@/components/products/product-dialog";
import { Button } from "@/components/ui/button";
import { SECTION_IDS } from "@/constants";
import { type Locale, localePath, PAGES } from "@/i18n/config";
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
  const { products, carousel } = dictionary;
  const labels = productLabels(dictionary);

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
          autoplay
          itemClassName="basis-[78%] sm:basis-[45%] lg:basis-1/4"
        >
          {items.map((listing) => (
            <ProductCard
              key={listing.product.id}
              listing={listing}
              locale={locale}
              labels={labels}
            />
          ))}
        </ContentCarousel>
      </Reveal>
      <div className="mt-8 flex justify-center lg:mt-12">
        <Button asChild variant="outline" size="lg">
          <Link href={localePath(locale, PAGES.catalog)}>
            {products.viewAll}
          </Link>
        </Button>
      </div>
    </Section>
  );
}
