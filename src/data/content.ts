/**
 * The content kept in the repository. The site shows it with
 * `USE_STATIC_CONTENT=true` or without a `DATABASE_URL`, and `prisma/seed.ts` loads it into an empty database.
 */
import { PANEL_THEMES } from "@/constants";
import type {
  CategoryRecord,
  GalleryRecord,
  ImageRecord,
  ProductRecord,
} from "@/data/records";

export const images = {
  fullSet: {
    path: "nail-set.jpg",
    width: 1283,
    height: 1600,
    alt: {
      es: "Quince uñas press on con flores, paisajes y una mariposa, expuestas en tres soportes sobre tela floreada",
      en: "Fifteen press-on nails with flowers, landscapes and a butterfly, displayed on three stands against floral fabric",
    },
  },
  process: {
    path: "nail-process.jpg",
    width: 1600,
    height: 1473,
    alt: {
      es: "Uña rosa con flores de cerezo en relieve y ramas pintadas, junto a una herramienta metálica",
      en: "Pink nail with raised cherry blossoms and painted branches, next to a metal tool",
    },
  },
  butterfly: {
    path: "nail-butterfly.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña lila con una mariposa iridiscente en tonos azules y violetas con contorno dorado",
      en: "Lilac nail with an iridescent blue and violet butterfly outlined in gold",
    },
  },
  raisedLily: {
    path: "nail-raised-lily.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña verde lima con una flor blanca y rosa en relieve y perlas en el centro",
      en: "Lime green nail with a raised white and pink flower with a pearl center",
    },
  },
  yellowTulips: {
    path: "nail-yellow-tulips.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña verde claro con dos tulipanes amarillos en relieve y hojas pintadas",
      en: "Light green nail with two raised yellow tulips and painted leaves",
    },
  },
  cherryBlossom: {
    path: "nail-cherry-blossom.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña color piel rosada con ramas pintadas y flores de cerezo blancas en relieve",
      en: "Blush nail with painted branches and raised white cherry blossoms",
    },
  },
  waterLilyPond: {
    path: "nail-water-lily-pond.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña pintada con un estanque de nenúfares rodeado de vegetación",
      en: "Nail painted with a water lily pond surrounded by greenery",
    },
  },
  forestPath: {
    path: "nail-forest-path.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña pintada con un sendero entre árboles verdes y flores",
      en: "Nail painted with a path winding through green trees and flowers",
    },
  },
  goldenRose: {
    path: "nail-golden-rose.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña rosa con una gran rosa dibujada con líneas doradas",
      en: "Pink nail with a large rose drawn in gold lines",
    },
  },
  pinkRoses: {
    path: "nail-pink-roses.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña blanca con pequeñas rosas rosadas y hojas verdes pintadas",
      en: "White nail painted with tiny pink roses and green leaves",
    },
  },
  daisyLavender: {
    path: "nail-daisy-lavender.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña transparente con una margarita, lavanda y gotas en relieve",
      en: "Clear nail with a daisy, lavender sprigs and raised droplets",
    },
  },
  roseCluster: {
    path: "nail-rose-cluster.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña lila con rosas en relieve y cadenas de perlitas plateadas",
      en: "Lilac nail with sculpted roses and strands of tiny silver beads",
    },
  },
  violetBlossoms: {
    path: "nail-violet-blossoms.jpg",
    width: 240,
    height: 300,
    alt: {
      es: "Uña blanca con textura y flores violetas pintadas",
      en: "Textured white nail with painted violet flowers",
    },
  },
  laceLeaves: {
    path: "nail-lace-leaves.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña lila con brillos y hojas blancas dibujadas como encaje",
      en: "Glittery lilac nail with white leaves drawn like lace",
    },
  },
  framedDaisies: {
    path: "nail-framed-daisies.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña rosa translúcida con flores blancas y un marco verde con borde dorado",
      en: "Sheer pink nail with white flowers inside a green frame edged in gold",
    },
  },
  gildedBlossoms: {
    path: "nail-gilded-blossoms.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña rosa translúcida con flores rosadas de contorno dorado",
      en: "Sheer pink nail with pink blossoms outlined in gold",
    },
  },
} satisfies Record<string, ImageRecord>;

// Category names are provisional until the business confirms them.
export const categories: readonly CategoryRecord[] = [
  {
    slug: "raised-flowers",
    theme: PANEL_THEMES.lavender,
    name: { es: "Flores en relieve", en: "Raised flowers" },
    description: {
      es: "Flores modeladas que sobresalen de la uña.",
      en: "Sculpted blooms that stand out from the nail.",
    },
    images: [images.roseCluster, images.raisedLily, images.daisyLavender],
  },
  {
    slug: "painted-flowers",
    theme: PANEL_THEMES.petal,
    name: { es: "Flores pintadas", en: "Painted flowers" },
    description: {
      es: "Ramos, rosas y hojas pintados sobre la uña.",
      en: "Sprigs, roses and leaves painted onto the nail.",
    },
    images: [images.violetBlossoms, images.goldenRose, images.pinkRoses],
  },
  {
    slug: "landscapes",
    theme: PANEL_THEMES.mist,
    name: { es: "Paisajes", en: "Landscapes" },
    description: {
      es: "Estanques y bosques en miniatura.",
      en: "Ponds and woodlands in miniature.",
    },
    images: [images.waterLilyPond, images.forestPath],
  },
  {
    slug: "butterflies",
    theme: PANEL_THEMES.outline,
    name: { es: "Mariposas", en: "Butterflies" },
    description: {
      es: "Alas iridiscentes con detalles dorados.",
      en: "Iridescent wings with golden details.",
    },
    images: [images.butterfly],
  },
];

// Product names are provisional until the business confirms them.
export const products: readonly ProductRecord[] = [
  {
    slug: "butterfly",
    name: { es: "Mariposa", en: "Butterfly" },
    description: {
      es: "Mariposa iridiscente con contorno dorado sobre lila.",
      en: "An iridescent butterfly edged in gold on lilac.",
    },
    image: images.butterfly,
    category: "butterflies",
    featured: true,
  },
  {
    slug: "raised-lily",
    name: { es: "Flor en relieve", en: "Raised flower" },
    description: {
      es: "Pétalos modelados y centro de perlas sobre verde lima.",
      en: "Sculpted petals and a pearl center on lime green.",
    },
    image: images.raisedLily,
    category: "raised-flowers",
    featured: true,
  },
  {
    slug: "yellow-tulips",
    name: { es: "Tulipanes amarillos", en: "Yellow tulips" },
    description: {
      es: "Tulipanes en relieve con hojas pintadas.",
      en: "Raised tulips with painted leaves.",
    },
    image: images.yellowTulips,
    category: "raised-flowers",
    featured: true,
  },
  {
    slug: "cherry-blossom",
    name: { es: "Flor de cerezo", en: "Cherry blossom" },
    description: {
      es: "Flores blancas en relieve sobre ramas pintadas.",
      en: "Raised white blooms on painted branches.",
    },
    image: images.cherryBlossom,
    category: "raised-flowers",
    featured: true,
  },
  {
    slug: "water-lily-pond",
    name: { es: "Estanque", en: "Lily pond" },
    description: {
      es: "Paisaje de nenúfares pintado en miniatura.",
      en: "A water lily landscape painted in miniature.",
    },
    image: images.waterLilyPond,
    category: "landscapes",
    featured: true,
  },
  {
    slug: "forest-path",
    name: { es: "Sendero del bosque", en: "Forest path" },
    description: {
      es: "Un camino entre árboles y flores, pintado en miniatura.",
      en: "A trail through trees and flowers, painted in miniature.",
    },
    image: images.forestPath,
    category: "landscapes",
    featured: true,
  },
  {
    slug: "golden-rose",
    name: { es: "Rosa dorada", en: "Golden rose" },
    description: {
      es: "Una gran rosa de líneas doradas sobre rosa suave.",
      en: "One large rose traced in gold on soft pink.",
    },
    image: images.goldenRose,
    category: "painted-flowers",
    featured: true,
  },
  {
    slug: "rose-garden",
    name: { es: "Jardín de rosas", en: "Rose garden" },
    description: {
      es: "Rosas pequeñas y hojas verdes pintadas sobre blanco.",
      en: "Tiny roses and green leaves painted on white.",
    },
    image: images.pinkRoses,
    category: "painted-flowers",
    featured: true,
  },
];

export const gallery: readonly GalleryRecord[] = [
  { image: images.fullSet },
  { image: images.daisyLavender },
  { image: images.roseCluster },
  { image: images.violetBlossoms },
  { image: images.laceLeaves },
  { image: images.framedDaisies },
  // Late in the strip: the about section below shows this photo too.
  { image: images.process },
  { image: images.gildedBlossoms },
];
