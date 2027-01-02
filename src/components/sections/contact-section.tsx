import { ContactLinks } from "@/components/common/contact-links";
import { DrawnNails } from "@/components/common/drawn-nails";
import { OrbitBack, OrbitFront, OrbitLayer } from "@/components/common/orbit";
import { Reveal } from "@/components/common/reveal";
import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { sectionHeadingId } from "@/lib/sections";
import type { ContactChannel } from "@/types";

/** Tight box around the orbit. */
const ORBIT_VIEW_BOX = "648 172 610 256";
const ORBIT_REVEAL_ID = "contact-orbit-reveal";

interface ContactSectionProps {
  dictionary: Dictionary["contact"];
  channels: readonly ContactChannel[];
}

export function ContactSection({ dictionary, channels }: ContactSectionProps) {
  const headingId = sectionHeadingId(SECTION_IDS.contact);
  const hasChannels = channels.length > 0;

  return (
    <section
      id={SECTION_IDS.contact}
      aria-labelledby={headingId}
      className="overflow-hidden bg-brand pt-16 text-center text-brand-foreground lg:pt-24"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal
          kind="orbit"
          className="@container relative aspect-610/256 w-full"
        >
          <OrbitLayer viewBox={ORBIT_VIEW_BOX}>
            <OrbitBack />
          </OrbitLayer>
          {/*
           * Sized with the orbit, so the headline sits inside it and the back
           * line runs behind and above the letters without cutting them.
           */}
          <h2
            id={headingId}
            className="absolute inset-x-0 top-[48%] -translate-y-1/2 text-[11.5cqw] leading-none"
          >
            {dictionary.title}
          </h2>
          <OrbitLayer viewBox={ORBIT_VIEW_BOX}>
            <OrbitFront revealId={ORBIT_REVEAL_ID} />
          </OrbitLayer>
        </Reveal>
        <p className="mx-auto mt-8 max-w-md text-lg text-pretty lg:text-xl">
          {hasChannels ? dictionary.description : dictionary.noChannels}
        </p>
        {hasChannels ? (
          <ContactLinks
            channels={channels}
            dictionary={dictionary}
            variant="buttons"
            className="mt-8"
          />
        ) : null}
        {/* The section cuts them, so they seem to come up from the footer. */}
        <DrawnNails className="mt-12 -mb-[9%] lg:mt-16" />
      </div>
    </section>
  );
}
