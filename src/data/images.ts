import type { LocalizedText } from "@/data/localized";
import type { Locale } from "@/i18n/config";
import type { ImageAsset } from "@/types";

interface LocalizedImage extends Omit<ImageAsset, "alt"> {
  alt: LocalizedText;
}

export const images = {
  fullSet: {
    src: "/images/nail-set.jpg",
    width: 1283,
    height: 1600,
    alt: {
      es: "Quince uñas press on con flores, paisajes y una mariposa, expuestas en tres soportes sobre tela floreada",
      en: "Fifteen press-on nails with flowers, landscapes and a butterfly, displayed on three stands against floral fabric",
    },
  },
  process: {
    src: "/images/nail-process.jpg",
    width: 1600,
    height: 1473,
    alt: {
      es: "Uña rosa con flores de cerezo en relieve y ramas pintadas, junto a una herramienta metálica",
      en: "Pink nail with raised cherry blossoms and painted branches, next to a metal tool",
    },
  },
  butterfly: {
    src: "/images/nail-butterfly.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña lila con una mariposa iridiscente en tonos azules y violetas con contorno dorado",
      en: "Lilac nail with an iridescent blue and violet butterfly outlined in gold",
    },
  },
  raisedLily: {
    src: "/images/nail-raised-lily.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña verde lima con una flor blanca y rosa en relieve y perlas en el centro",
      en: "Lime green nail with a raised white and pink flower with a pearl center",
    },
  },
  yellowTulips: {
    src: "/images/nail-yellow-tulips.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña verde claro con dos tulipanes amarillos en relieve y hojas pintadas",
      en: "Light green nail with two raised yellow tulips and painted leaves",
    },
  },
  cherryBlossom: {
    src: "/images/nail-cherry-blossom.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña color piel rosada con ramas pintadas y flores de cerezo blancas en relieve",
      en: "Blush nail with painted branches and raised white cherry blossoms",
    },
  },
  waterLilyPond: {
    src: "/images/nail-water-lily-pond.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña pintada con un estanque de nenúfares rodeado de vegetación",
      en: "Nail painted with a water lily pond surrounded by greenery",
    },
  },
  forestPath: {
    src: "/images/nail-forest-path.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña pintada con un sendero entre árboles verdes y flores",
      en: "Nail painted with a path winding through green trees and flowers",
    },
  },
  goldenRose: {
    src: "/images/nail-golden-rose.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña rosa con una gran rosa dibujada con líneas doradas",
      en: "Pink nail with a large rose drawn in gold lines",
    },
  },
  pinkRoses: {
    src: "/images/nail-pink-roses.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña blanca con pequeñas rosas rosadas y hojas verdes pintadas",
      en: "White nail painted with tiny pink roses and green leaves",
    },
  },
  daisyLavender: {
    src: "/images/nail-daisy-lavender.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña transparente con una margarita, lavanda y gotas en relieve",
      en: "Clear nail with a daisy, lavender sprigs and raised droplets",
    },
  },
  roseCluster: {
    src: "/images/nail-rose-cluster.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña lila con rosas en relieve y cadenas de perlitas plateadas",
      en: "Lilac nail with sculpted roses and strands of tiny silver beads",
    },
  },
  violetBlossoms: {
    src: "/images/nail-violet-blossoms.jpg",
    width: 240,
    height: 300,
    alt: {
      es: "Uña blanca con textura y flores violetas pintadas",
      en: "Textured white nail with painted violet flowers",
    },
  },
  laceLeaves: {
    src: "/images/nail-lace-leaves.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña lila con brillos y hojas blancas dibujadas como encaje",
      en: "Glittery lilac nail with white leaves drawn like lace",
    },
  },
  framedDaisies: {
    src: "/images/nail-framed-daisies.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña rosa translúcida con flores blancas y un marco verde con borde dorado",
      en: "Sheer pink nail with white flowers inside a green frame edged in gold",
    },
  },
  gildedBlossoms: {
    src: "/images/nail-gilded-blossoms.jpg",
    width: 264,
    height: 330,
    alt: {
      es: "Uña rosa translúcida con flores rosadas de contorno dorado",
      en: "Sheer pink nail with pink blossoms outlined in gold",
    },
  },
} satisfies Record<string, LocalizedImage>;

export function resolveImage(
  image: LocalizedImage,
  locale: Locale,
): ImageAsset {
  return { ...image, alt: image.alt[locale] };
}
