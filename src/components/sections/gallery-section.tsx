import { Section } from "@/components/common/section";
import { GalleryWall } from "@/components/sections/gallery-wall";
import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import type { GalleryItem } from "@/types";

interface GallerySectionProps {
  dictionary: Dictionary;
  items: GalleryItem[];
}

export function GallerySection({ dictionary, items }: GallerySectionProps) {
  const { gallery } = dictionary;

  return (
    <Section
      id={SECTION_IDS.gallery}
      title={gallery.title}
      description={gallery.description}
      // The scroll bar would make an edge to edge wall wider than the page.
      className="overflow-x-clip bg-secondary pb-2 lg:pb-3"
    >
      <GalleryWall items={items} labels={gallery} />
    </Section>
  );
}
