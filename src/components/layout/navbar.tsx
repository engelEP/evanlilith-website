import Image from "next/image";
import Link from "next/link";

import { HeaderShell } from "@/components/layout/header-shell";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { SectionNav } from "@/components/layout/section-nav";
import { Button } from "@/components/ui/button";
import { navigationLinks } from "@/config/navigation";
import { SITE } from "@/config/site";
import { SECTION_IDS } from "@/constants";
import { localePath, type Locale, type PageId } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { sectionHref } from "@/lib/sections";
import { cn } from "@/lib/utils";

interface NavbarProps {
  locale: Locale;
  page: PageId;
  dictionary: Dictionary;
}

export function Navbar({ locale, page, dictionary }: NavbarProps) {
  const { common, nav, localeSwitcher } = dictionary;
  const links = navigationLinks(locale, page, nav);
  const action = {
    href: sectionHref(SECTION_IDS.contact, locale, page),
    label: nav.action,
  };
  const switcher = (
    <LocaleSwitcher locale={locale} page={page} dictionary={localeSwitcher} />
  );

  return (
    <HeaderShell>
      <div
        className={cn(
          PAGE_CONTAINER,
          "flex h-full items-center justify-between gap-2 px-[min(1.25rem,5vw)] sm:gap-3",
        )}
      >
        <Link
          href={localePath(locale)}
          className="min-w-0 rounded-md lg:shrink-0"
        >
          <Image
            src={SITE.logo.src}
            width={SITE.logo.width}
            height={SITE.logo.height}
            alt={common.homeLink}
            sizes="(min-width: 80rem) 180px, (min-width: 64rem) 158px, 135px"
            // Gives way first on narrow screens with large text.
            className="h-auto max-h-12 w-auto max-w-full lg:h-14 lg:max-h-none xl:h-16"
          />
        </Link>

        <SectionNav
          label={nav.label}
          links={links}
          className="hidden lg:block"
        />

        <div className="flex shrink-0 items-center gap-2 xl:gap-4">
          {switcher}
          <Button asChild className="hidden lg:inline-flex">
            <a href={action.href}>{action.label}</a>
          </Button>
          <div className="lg:hidden">
            <MobileMenu
              labels={{
                open: nav.openMenu,
                close: nav.closeMenu,
                title: nav.menuTitle,
                navigation: nav.label,
              }}
              links={links}
              action={action}
            >
              {switcher}
            </MobileMenu>
          </div>
        </div>
      </div>
    </HeaderShell>
  );
}
