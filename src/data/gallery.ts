import { LOCAL_IMAGE_BASE } from "@/constants";
import * as content from "@/data/content";
import { readGallery } from "@/data/database";
import { resolveGalleryItem, resolveImage } from "@/data/records";
import { fromSource } from "@/data/source";
import type { Locale } from "@/i18n/config";
import type { GalleryItem, ImageAsset } from "@/types";

export async function getGalleryItems(locale: Locale): Promise<GalleryItem[]> {
  const { records, imageBase } = await fromSource(content.gallery, readGallery);

  return records.map((record) => resolveGalleryItem(record, locale, imageBase));
}

/* The next two belong to the design, so they stay in the repository. */

/** Photo of the whole set, used by the hero. */
export function getHeroImage(locale: Locale): ImageAsset {
  return resolveImage(content.images.fullSet, locale, LOCAL_IMAGE_BASE);
}

/** Work-in-progress photo, used by the about section. */
export function getProcessImage(locale: Locale): ImageAsset {
  return resolveImage(content.images.process, locale, LOCAL_IMAGE_BASE);
}
