import { CATEGORY_IDS } from "@/constants";
import { images, resolveImage } from "@/data/images";
import type { LocalizedText } from "@/data/localized";
import type { Locale } from "@/i18n/config";
import type { Category } from "@/types";

interface CategoryRecord extends Pick<Category, "id"> {
  name: LocalizedText;
  description: LocalizedText;
  /** Up to three photos, fanned left to right with the middle one on top. */
  images: readonly (keyof typeof images)[];
}

// Category names are provisional until the business confirms them.
const categories: readonly CategoryRecord[] = [
  {
    id: CATEGORY_IDS.raisedFlowers,
    name: { es: "Flores en relieve", en: "Raised flowers" },
    description: {
      es: "Flores modeladas que sobresalen de la uña.",
      en: "Sculpted blooms that stand out from the nail.",
    },
    images: ["roseCluster", "raisedLily", "daisyLavender"],
  },
  {
    id: CATEGORY_IDS.paintedFlowers,
    name: { es: "Flores pintadas", en: "Painted flowers" },
    description: {
      es: "Ramos, rosas y hojas pintados sobre la uña.",
      en: "Sprigs, roses and leaves painted onto the nail.",
    },
    images: ["violetBlossoms", "goldenRose", "pinkRoses"],
  },
  {
    id: CATEGORY_IDS.landscapes,
    name: { es: "Paisajes", en: "Landscapes" },
    description: {
      es: "Estanques y bosques en miniatura.",
      en: "Ponds and woodlands in miniature.",
    },
    images: ["waterLilyPond", "forestPath"],
  },
  {
    id: CATEGORY_IDS.butterflies,
    name: { es: "Mariposas", en: "Butterflies" },
    description: {
      es: "Alas iridiscentes con detalles dorados.",
      en: "Iridescent wings with golden details.",
    },
    images: ["butterfly"],
  },
];

export function getCategories(locale: Locale): Category[] {
  return categories.map((category) => ({
    id: category.id,
    name: category.name[locale],
    description: category.description[locale],
    images: category.images.map((id) => resolveImage(images[id], locale)),
  }));
}
