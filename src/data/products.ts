import { CATEGORY_IDS } from "@/constants";
import { images, resolveImage } from "@/data/images";
import type { LocalizedText } from "@/data/localized";
import type { Locale } from "@/i18n/config";
import type { Product } from "@/types";

interface ProductRecord extends Omit<
  Product,
  "name" | "description" | "image"
> {
  name: LocalizedText;
  description: LocalizedText;
  image: keyof typeof images;
}

// Product names are provisional until the business confirms them.
const products: readonly ProductRecord[] = [
  {
    id: "butterfly",
    name: { es: "Mariposa", en: "Butterfly" },
    description: {
      es: "Mariposa iridiscente con contorno dorado sobre lila.",
      en: "An iridescent butterfly edged in gold on lilac.",
    },
    image: "butterfly",
    category: CATEGORY_IDS.butterflies,
    featured: true,
  },
  {
    id: "raised-lily",
    name: { es: "Flor en relieve", en: "Raised flower" },
    description: {
      es: "Pétalos modelados y centro de perlas sobre verde lima.",
      en: "Sculpted petals and a pearl center on lime green.",
    },
    image: "raisedLily",
    category: CATEGORY_IDS.raisedFlowers,
    featured: true,
  },
  {
    id: "yellow-tulips",
    name: { es: "Tulipanes amarillos", en: "Yellow tulips" },
    description: {
      es: "Tulipanes en relieve con hojas pintadas.",
      en: "Raised tulips with painted leaves.",
    },
    image: "yellowTulips",
    category: CATEGORY_IDS.raisedFlowers,
    featured: true,
  },
  {
    id: "cherry-blossom",
    name: { es: "Flor de cerezo", en: "Cherry blossom" },
    description: {
      es: "Flores blancas en relieve sobre ramas pintadas.",
      en: "Raised white blooms on painted branches.",
    },
    image: "cherryBlossom",
    category: CATEGORY_IDS.raisedFlowers,
    featured: true,
  },
  {
    id: "water-lily-pond",
    name: { es: "Estanque", en: "Lily pond" },
    description: {
      es: "Paisaje de nenúfares pintado en miniatura.",
      en: "A water lily landscape painted in miniature.",
    },
    image: "waterLilyPond",
    category: CATEGORY_IDS.landscapes,
    featured: true,
  },
  {
    id: "forest-path",
    name: { es: "Sendero del bosque", en: "Forest path" },
    description: {
      es: "Un camino entre árboles y flores, pintado en miniatura.",
      en: "A trail through trees and flowers, painted in miniature.",
    },
    image: "forestPath",
    category: CATEGORY_IDS.landscapes,
    featured: true,
  },
  {
    id: "golden-rose",
    name: { es: "Rosa dorada", en: "Golden rose" },
    description: {
      es: "Una gran rosa de líneas doradas sobre rosa suave.",
      en: "One large rose traced in gold on soft pink.",
    },
    image: "goldenRose",
    category: CATEGORY_IDS.paintedFlowers,
    featured: true,
  },
  {
    id: "rose-garden",
    name: { es: "Jardín de rosas", en: "Rose garden" },
    description: {
      es: "Rosas pequeñas y hojas verdes pintadas sobre blanco.",
      en: "Tiny roses and green leaves painted on white.",
    },
    image: "pinkRoses",
    category: CATEGORY_IDS.paintedFlowers,
    featured: true,
  },
];

export function getFeaturedProducts(locale: Locale): Product[] {
  return products
    .filter((product) => product.featured)
    .map((product) => ({
      ...product,
      name: product.name[locale],
      description: product.description[locale],
      image: resolveImage(images[product.image], locale),
    }));
}
