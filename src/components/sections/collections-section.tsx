import { Reveal } from "@/components/common/reveal";
import { Section } from "@/components/common/section";
import { CollectionPanel } from "@/components/products/collection-panel";
import { SECTION_IDS } from "@/constants";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { bentoShapes, type PanelShape } from "@/lib/bento";
import { collectionHref } from "@/lib/collection-href";
import type { Category } from "@/types";

const SPANS: Record<PanelShape, string> = {
  large: "col-span-2 md:row-span-2",
  wide: "col-span-2",
  small: "",
  full: "col-span-2 md:col-span-4",
};

interface CollectionsSectionProps {
  dictionary: Dictionary;
  locale: Locale;
  categories: Category[];
}

/** Every collection at once, in panels of different sizes. */
export function CollectionsSection({
  dictionary,
  locale,
  categories,
}: CollectionsSectionProps) {
  const { collections } = dictionary;
  const shapes = bentoShapes(categories.length);

  return (
    <Section
      id={SECTION_IDS.collections}
      title={collections.title}
      description={collections.description}
      className="bg-background pt-4 lg:pt-6"
    >
      <Reveal kind="fan">
        <ul className="grid grid-cols-2 gap-3 md:auto-rows-[minmax(17rem,auto)] md:grid-cols-4 md:gap-4 lg:auto-rows-[minmax(19rem,auto)]">
          {categories.map((category, index) => {
            const shape = shapes[index] ?? "wide";

            return (
              <li key={category.id} className={SPANS[shape]}>
                <CollectionPanel
                  category={category}
                  shape={shape}
                  href={collectionHref(locale, category.id)}
                />
              </li>
            );
          })}
        </ul>
      </Reveal>
    </Section>
  );
}
