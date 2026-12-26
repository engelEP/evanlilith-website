import { images, resolveImage } from "@/data/images";
import type { Locale } from "@/i18n/config";
import type { GalleryItem, ImageAsset } from "@/types";

const galleryImages = [
  "fullSet",
  "daisyLavender",
  "roseCluster",
  "violetBlossoms",
  "laceLeaves",
  "framedDaisies",
  // Late in the strip: the about section below shows this photo too.
  "process",
  "gildedBlossoms",
] as const satisfies readonly (keyof typeof images)[];

export function getGalleryItems(locale: Locale): GalleryItem[] {
  return galleryImages.map((id) => ({
    id,
    image: resolveImage(images[id], locale),
  }));
}

/** Photo of the whole set, used by the hero. */
export function getHeroImage(locale: Locale): ImageAsset {
  return resolveImage(images.fullSet, locale);
}

/** Work-in-progress photo, used by the about section. */
export function getProcessImage(locale: Locale): ImageAsset {
  return resolveImage(images.process, locale);
}
