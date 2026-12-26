/**
 * Content with every language, as both sources provide it: the repository and
 * the database. The accessors resolve it for one locale.
 */
import type { PanelTheme } from "@/constants";
import type { Locale } from "@/i18n/config";
import type {
  Category,
  ContactSettings,
  GalleryItem,
  ImageAsset,
  Price,
  Product,
} from "@/types";

export type LocalizedText = Record<Locale, string>;

export interface ImageRecord {
  /** Relative to the place the photos are stored in. */
  path: string;
  width: number;
  height: number;
  alt: LocalizedText;
}

export interface ProductRecord {
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image: ImageRecord;
  /** Slug of its category. */
  category: string;
  featured: boolean;
  price?: Price;
}

export interface CategoryRecord {
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  theme: PanelTheme;
  /** Up to three photos, fanned left to right with the middle one on top. */
  images: readonly ImageRecord[];
}

export interface GalleryRecord {
  image: ImageRecord;
}

export interface SettingsRecord {
  contact: ContactSettings;
  texts: {
    heroTitle: LocalizedText;
    heroText: LocalizedText;
    aboutText: LocalizedText;
  };
}

export function resolveImage(
  image: ImageRecord,
  locale: Locale,
  base: string,
): ImageAsset {
  return {
    src: `${base}/${image.path}`,
    width: image.width,
    height: image.height,
    alt: image.alt[locale],
  };
}

export function resolveProduct(
  record: ProductRecord,
  locale: Locale,
  base: string,
): Product {
  return {
    id: record.slug,
    name: record.name[locale],
    description: record.description[locale],
    image: resolveImage(record.image, locale, base),
    category: record.category,
    featured: record.featured,
    ...(record.price && { price: record.price }),
  };
}

export function resolveCategory(
  record: CategoryRecord,
  locale: Locale,
  base: string,
): Category {
  return {
    id: record.slug,
    name: record.name[locale],
    description: record.description[locale],
    theme: record.theme,
    images: record.images.map((image) => resolveImage(image, locale, base)),
  };
}

export function resolveGalleryItem(
  record: GalleryRecord,
  locale: Locale,
  base: string,
): GalleryItem {
  return {
    id: record.image.path,
    image: resolveImage(record.image, locale, base),
  };
}
