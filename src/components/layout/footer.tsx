import Image from "next/image";

import { ContactLinks } from "@/components/common/contact-links";
import { PageLink } from "@/components/common/page-link";
import { Sparkle } from "@/components/common/sparkle";
import { Sticker } from "@/components/common/sticker";
import { CollectionNail } from "@/components/layout/collection-nail";
import { CHIP_NAIL, NailChip } from "@/components/layout/nail-chip";
import { SectionNail } from "@/components/layout/section-nail";
import { navigationPages } from "@/config/navigation";
import { SITE } from "@/config/site";
import type { Locale, PageId } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { formatTemplate } from "@/lib/format-template";
import { cn } from "@/lib/utils";
import type { Category, ContactChannel } from "@/types";

interface FooterProps {
  locale: Locale;
  page: PageId;
  dictionary: Dictionary;
  categories: readonly Category[];
  channels: readonly ContactChannel[];
}

/** Closes every page with the same nails and pills as the menus. */
export function Footer({
  locale,
  page,
  dictionary,
  categories,
  channels,
}: FooterProps) {
  const { nav, footer, contact } = dictionary;
  const pages = navigationPages(locale, page, nav, categories);
  // Pages are static, so this is the year of the latest build.
  const year = new Date().getFullYear();

  return (
    <footer className="bg-accent text-accent-foreground">
      <div className={cn(PAGE_CONTAINER, "pt-12 pb-8 lg:pt-16")}>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-16">
          {/* The logo has a white ground, so it always sits on white. */}
          <Sticker className="shrink-0 self-start rounded-card bg-background px-6 py-4">
            <Image
              src={SITE.logo.src}
              width={SITE.logo.width}
              height={SITE.logo.height}
              alt={SITE.fullName}
              sizes="225px"
              className="h-20 w-auto"
            />
          </Sticker>
          <nav aria-label={footer.navigationLabel} className="min-w-0 flex-1">
            <ul className="grid gap-8 md:grid-cols-2 md:gap-10">
              {pages.map(({ href, label, sections, collections }) => (
                <li key={href}>
                  <PageLink
                    href={href}
                    className="link-underline inline-flex min-h-11 items-center gap-2 rounded-md font-heading text-2xl font-medium"
                  >
                    {label}
                  </PageLink>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {sections.map((section) => (
                      <li key={section.id}>
                        <NailChip href={section.href}>
                          <SectionNail id={section.id} className={CHIP_NAIL} />
                          {section.label}
                        </NailChip>
                      </li>
                    ))}
                    {collections.map((collection) => (
                      <li key={collection.id} className="max-w-full">
                        <NailChip href={collection.href}>
                          <CollectionNail
                            image={collection.image}
                            className={CHIP_NAIL}
                          />
                          <span className="min-w-0 wrap-break-word">
                            {collection.label}
                          </span>
                        </NailChip>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {channels.length > 0 ? (
          <div className="mt-10">
            <h2 className="flex min-h-11 items-center text-2xl">
              {footer.contactTitle}
            </h2>
            <ContactLinks
              channels={channels}
              dictionary={contact}
              className="sm:flex-row sm:flex-wrap sm:gap-x-7"
            />
          </div>
        ) : null}
        <p className="mt-10 flex items-center gap-2 border-t-2 border-background pt-6 text-sm">
          <Sparkle className="size-3 shrink-0" />
          {formatTemplate(footer.rights, { year, brand: SITE.fullName })}
        </p>
      </div>
    </footer>
  );
}
