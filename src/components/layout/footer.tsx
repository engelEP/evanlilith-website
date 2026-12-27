import Image from "next/image";

import { ContactLinks } from "@/components/common/contact-links";
import { PageLink } from "@/components/common/page-link";
import { navigationPages } from "@/config/navigation";
import { SITE } from "@/config/site";
import type { Locale, PageId } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { formatTemplate } from "@/lib/format-template";
import { cn } from "@/lib/utils";
import type { ContactChannel } from "@/types";

interface FooterProps {
  locale: Locale;
  page: PageId;
  dictionary: Dictionary;
  channels: readonly ContactChannel[];
}

export function Footer({ locale, page, dictionary, channels }: FooterProps) {
  const { nav, footer, contact } = dictionary;
  const links = navigationPages(locale, page, nav).flatMap(
    ({ sections, ...link }) => [link, ...sections],
  );
  // Pages are static, so this is the year of the latest build.
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <div className={cn(PAGE_CONTAINER, "py-12")}>
        <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
          <Image
            src={SITE.logo.src}
            width={SITE.logo.width}
            height={SITE.logo.height}
            alt={SITE.fullName}
            sizes="225px"
            className="h-20 w-auto self-start"
          />
          <div className="flex flex-col gap-8 md:items-end">
            <nav aria-label={footer.navigationLabel}>
              <ul className="md:flex md:flex-wrap md:justify-end md:gap-x-7">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <PageLink
                      href={href}
                      className="link-underline inline-flex min-h-11 items-center rounded-md"
                    >
                      {label}
                    </PageLink>
                  </li>
                ))}
              </ul>
            </nav>
            {channels.length > 0 ? (
              <div>
                <h2 className="flex min-h-11 items-center text-lg md:justify-end">
                  {footer.contactTitle}
                </h2>
                <ContactLinks
                  channels={channels}
                  dictionary={contact}
                  className="md:flex-row md:flex-wrap md:justify-end md:gap-x-7"
                />
              </div>
            ) : null}
          </div>
        </div>
        <p className="mt-10 border-t pt-6 text-sm text-muted-foreground">
          {formatTemplate(footer.rights, { year, brand: SITE.fullName })}
        </p>
      </div>
    </footer>
  );
}
