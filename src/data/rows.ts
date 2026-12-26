/**
 * Turns database rows into content records. A row the site would show broken
 * throws, so the build fails instead of publishing it.
 */
import { PANEL_THEMES, type PanelTheme } from "@/constants";
import type {
  CategoryRecord,
  GalleryRecord,
  ImageRecord,
  LocalizedText,
  ProductRecord,
  SettingsRecord,
} from "@/data/records";
import type { PanelTheme as ThemeValue } from "@/generated/prisma/enums";
import { missingToPublish } from "@/server/products/publish-rules";
import type { Price } from "@/types";

const THEMES: Record<ThemeValue, PanelTheme> = {
  LAVENDER: PANEL_THEMES.lavender,
  PETAL: PANEL_THEMES.petal,
  MIST: PANEL_THEMES.mist,
  OUTLINE: PANEL_THEMES.outline,
};

interface ImageRow {
  path: string;
  width: number;
  height: number;
  altEs: string;
  altEn: string;
}

export interface ProductRow {
  slug: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  featured: boolean;
  /** Prisma returns a `Decimal`. */
  priceAmount: { toString(): string } | null;
  priceCurrency: string | null;
  image: ImageRow | null;
  category: { slug: string };
}

export interface CategoryRow {
  slug: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  theme: ThemeValue;
  images: readonly { image: ImageRow }[];
}

function localized(es: string, en: string, field: string): LocalizedText {
  if (es.trim() === "" || en.trim() === "") {
    throw new Error(`${field} is missing in one of the languages.`);
  }

  return { es, en };
}

function toImageRecord(row: ImageRow): ImageRecord {
  return {
    path: row.path,
    width: row.width,
    height: row.height,
    alt: localized(row.altEs, row.altEn, `Alt text of photo "${row.path}"`),
  };
}

function toPrice(row: ProductRow): Price | undefined {
  const { priceAmount, priceCurrency } = row;

  if (priceAmount === null && priceCurrency === null) {
    return undefined;
  }

  if (priceAmount === null || priceCurrency === null) {
    throw new Error(
      `Product "${row.slug}" needs both a price and a currency, or neither.`,
    );
  }

  return { amount: Number(priceAmount.toString()), currency: priceCurrency };
}

export function toProductRecord(row: ProductRow): ProductRecord {
  const missing = Object.keys(missingToPublish(row));

  if (missing.length > 0 || row.image === null) {
    throw new Error(
      `Published product "${row.slug}" is missing: ${missing.join(", ")}.`,
    );
  }

  const price = toPrice(row);

  return {
    slug: row.slug,
    name: { es: row.nameEs, en: row.nameEn },
    description: { es: row.descriptionEs, en: row.descriptionEn },
    image: toImageRecord(row.image),
    category: row.category.slug,
    featured: row.featured,
    ...(price && { price }),
  };
}

export function toCategoryRecord(row: CategoryRow): CategoryRecord {
  const owner = `of collection "${row.slug}"`;

  return {
    slug: row.slug,
    name: localized(row.nameEs, row.nameEn, `Name ${owner}`),
    description: localized(
      row.descriptionEs,
      row.descriptionEn,
      `Description ${owner}`,
    ),
    theme: THEMES[row.theme],
    images: row.images.map(({ image }) => toImageRecord(image)),
  };
}

export function toGalleryRecord(row: { image: ImageRow }): GalleryRecord {
  return { image: toImageRecord(row.image) };
}

export interface SettingsRow {
  whatsappNumber: string | null;
  contactEmail: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  heroTitleEs: string;
  heroTitleEn: string;
  heroTextEs: string;
  heroTextEn: string;
  aboutTextEs: string;
  aboutTextEn: string;
}

export function toSettingsRecord(row: SettingsRow): SettingsRecord {
  return {
    contact: {
      whatsappNumber: row.whatsappNumber ?? undefined,
      contactEmail: row.contactEmail ?? undefined,
      instagramUrl: row.instagramUrl ?? undefined,
      facebookUrl: row.facebookUrl ?? undefined,
      tiktokUrl: row.tiktokUrl ?? undefined,
    },
    texts: {
      heroTitle: localized(row.heroTitleEs, row.heroTitleEn, "Hero title"),
      heroText: localized(row.heroTextEs, row.heroTextEn, "Hero text"),
      aboutText: localized(row.aboutTextEs, row.aboutTextEn, "About text"),
    },
  };
}
