import Image from "next/image";

import { NailFrame } from "@/components/common/nail-frame";
import { OrbitBack, OrbitFront, OrbitLayer } from "@/components/common/orbit";
import { Button } from "@/components/ui/button";
import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { sectionHeadingId, hashHref } from "@/lib/sections";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";

/*
 * The artwork is drawn on a 616 x 540 canvas. The SVG layers use it as their
 * viewBox and the photo is placed with the matching percentages, so the whole
 * composition scales as one piece.
 */
const ARTWORK_VIEW_BOX = "645 30 616 540";
const ORBIT_REVEAL_ID = "hero-orbit-reveal";

/** In the order they land. */
const SPARKLES = [
  {
    d: "M700 90q5 33 38 38q-33 5-38 38q-5-33-38-38q33-5 38-38z",
    className: "fill-foreground",
  },
  {
    d: "M1185 80q3 19 22 22q-19 3-22 22q-3-19-22-22q19-3 22-22z",
    className: "fill-background",
  },
  {
    d: "M1190 440q4 24 28 28q-24 4-28 28q-4-24-28-28q24-4 28-28z",
    className: "fill-foreground",
  },
] as const;

interface HeroSectionProps {
  dictionary: Dictionary;
  image: ImageAsset;
}

export function HeroSection({ dictionary, image }: HeroSectionProps) {
  const { hero } = dictionary;
  const headingId = sectionHeadingId(SECTION_IDS.hero);

  return (
    <section
      id={SECTION_IDS.hero}
      aria-labelledby={headingId}
      // Its ground goes up behind the floating bar.
      className="-mt-(--navbar-height) overflow-hidden bg-brand pt-(--navbar-height) text-brand-foreground"
    >
      <div
        className={cn(
          PAGE_CONTAINER,
          "grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.3fr] lg:gap-6 lg:py-[clamp(2rem,5svh,4.5rem)]",
        )}
      >
        <div>
          <h1
            id={headingId}
            className="text-[clamp(2.5rem,1.2rem+5.4vw,4.625rem)] leading-[1.05] tracking-tight"
          >
            {hero.title}
          </h1>
          <p className="mt-5 max-w-md text-lg text-pretty lg:text-xl">
            {hero.text}
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Button asChild>
              <a href={hashHref(SECTION_IDS.products)}>{hero.primaryAction}</a>
            </Button>
            <Button asChild variant="outline">
              <a href={hashHref(SECTION_IDS.contact)}>{hero.secondaryAction}</a>
            </Button>
          </div>
        </div>

        {/* The CSS intro runs once per document, as every visit is one. */}
        <div
          data-orbit-intro
          className="@container relative mx-auto aspect-616/540 w-full max-w-154 lg:max-w-[min(100%,max(32rem,(100svh-var(--navbar-height)-8rem)*1.14))]"
        >
          <OrbitLayer viewBox={ARTWORK_VIEW_BOX}>
            <OrbitBack />
          </OrbitLayer>
          <NailFrame className="absolute top-[1.48%] left-[18%] h-[97.04%] w-[64%] border-[length:1.14cqw]">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 48rem) 420px, 65vw"
              // Balances the outer nails of the middle row inside the outline.
              className="object-cover object-[55%_50%]"
            />
          </NailFrame>
          <OrbitLayer viewBox={ARTWORK_VIEW_BOX}>
            <OrbitFront revealId={ORBIT_REVEAL_ID} />
            {SPARKLES.map(({ d, className }, index) => (
              <path
                key={d}
                data-sparkle={index + 1}
                d={d}
                className={className}
              />
            ))}
          </OrbitLayer>
        </div>
      </div>
    </section>
  );
}
