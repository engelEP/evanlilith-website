import { notFound } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { MAIN_CONTENT_ID } from "@/constants";
import { getCategories } from "@/data/categories";
import { getSiteSettings } from "@/data/settings";
import { isLocale, PAGES } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { buildContactChannels } from "@/lib/contact";
import { cn } from "@/lib/utils";

/** Stays in place while the pages inside change. */
export default async function CatalogLayout({
  children,
  params,
}: LayoutProps<"/[locale]/products">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const [{ contact }, categories] = await Promise.all([
    getSiteSettings(locale),
    getCategories(locale),
  ]);
  const dictionary = getDictionary(locale);

  return (
    <>
      <Navbar
        locale={locale}
        page={PAGES.catalog}
        dictionary={dictionary}
        categories={categories}
      />
      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className={cn(PAGE_CONTAINER, "min-h-dvh py-10 outline-none lg:py-14")}
      >
        {children}
      </main>
      <Footer
        locale={locale}
        page={PAGES.catalog}
        dictionary={dictionary}
        categories={categories}
        channels={buildContactChannels(contact)}
      />
    </>
  );
}
