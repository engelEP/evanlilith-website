import { ContentCarousel } from "@/components/common/content-carousel";
import { Reveal } from "@/components/common/reveal";
import { Section } from "@/components/common/section";
import { CollectionPanel } from "@/components/products/collection-panel";
import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import type { Category } from "@/types";

interface CollectionsSectionProps {
  dictionary: Dictionary;
  categories: Category[];
}

export function CollectionsSection({
  dictionary,
  categories,
}: CollectionsSectionProps) {
  const { collections, carousel } = dictionary;

  return (
    <Section
      id={SECTION_IDS.collections}
      title={collections.title}
      description={collections.description}
      className="bg-background pt-4 lg:pt-6"
    >
      <Reveal kind="fan">
        <ContentCarousel
          label={carousel.collectionsLabel}
          labels={carousel}
          itemClassName="basis-[88%] lg:basis-[84%]"
          bleed
        >
          {categories.map((category) => (
            <CollectionPanel key={category.id} category={category} />
          ))}
        </ContentCarousel>
      </Reveal>
    </Section>
  );
}
