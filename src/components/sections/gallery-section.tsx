import { Reveal } from "@/components/common/reveal";
import { Section } from "@/components/common/section";
import { GalleryCarousel } from "@/components/sections/gallery-carousel";
import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import type { GalleryItem } from "@/types";

interface GallerySectionProps {
  dictionary: Dictionary;
  items: GalleryItem[];
}

export function GallerySection({ dictionary, items }: GallerySectionProps) {
  const { gallery, carousel } = dictionary;

  return (
    <Section
      id={SECTION_IDS.gallery}
      title={gallery.title}
      description={gallery.description}
      // Clips the strip while it glides in from the right.
      className="overflow-x-clip bg-secondary"
    >
      <Reveal kind="strip">
        <GalleryCarousel
          items={items}
          labels={gallery}
          carouselLabel={carousel.galleryLabel}
          carouselLabels={carousel}
        />
      </Reveal>
    </Section>
  );
}
