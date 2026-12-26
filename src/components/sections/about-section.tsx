import Image from "next/image";

import { Reveal } from "@/components/common/reveal";
import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { SECTION_TITLE } from "@/lib/class-names";
import { sectionHeadingId } from "@/lib/sections";
import type { ImageAsset } from "@/types";

interface AboutSectionProps {
  dictionary: Dictionary["about"];
  image: ImageAsset;
}

export function AboutSection({ dictionary, image }: AboutSectionProps) {
  const headingId = sectionHeadingId(SECTION_IDS.about);

  return (
    <section
      id={SECTION_IDS.about}
      aria-labelledby={headingId}
      className="@container bg-accent"
    >
      <div className="grid lg:grid-cols-[11fr_9fr]">
        <Reveal
          kind="photo"
          className="relative aspect-4/3 md:aspect-16/9 lg:aspect-auto lg:min-h-144"
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 64rem) 55vw, 100vw"
            className="object-cover"
          />
        </Reveal>
        {/*
         * The right padding keeps the text on the page grid on wide screens:
         * 80rem and 3.5rem are the width and `lg` padding of `PAGE_CONTAINER`.
         */}
        <div className="self-center px-5 py-14 sm:px-8 lg:py-20 lg:pr-[max(3.5rem,(100cqw-80rem)/2+3.5rem)] lg:pl-16">
          <h2 id={headingId} className={SECTION_TITLE}>
            {dictionary.title}
          </h2>
          <Reveal kind="sentence">
            <p className="mt-6 max-w-2xl font-heading text-[clamp(1.75rem,1rem+1.6vw,2.625rem)] leading-tight text-pretty">
              {dictionary.text}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
