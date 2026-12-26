import type { Metadata } from "next";

import { fontVariables } from "@/app/fonts";
import { Button } from "@/components/ui/button";
import { SITE } from "@/config/site";
import { defaultLocale, localePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

import "./globals.css";

export const metadata: Metadata = {
  title: `${getDictionary(defaultLocale).notFound.title} | ${SITE.name}`,
};

/**
 * Unmatched URLs have no reliable locale, so the 404 page offers every
 * language, each block marked with its own `lang`.
 */
export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale} className={fontVariables}>
      <body>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-12 px-6 text-center">
          {locales.map((locale) => {
            const { notFound } = getDictionary(locale);
            const Heading = locale === defaultLocale ? "h1" : "h2";

            return (
              <div
                key={locale}
                lang={locale}
                className="flex flex-col items-center gap-4"
              >
                <Heading className="text-3xl">{notFound.title}</Heading>
                <p className="text-muted-foreground">{notFound.description}</p>
                <Button
                  asChild
                  variant={locale === defaultLocale ? "default" : "outline"}
                >
                  {/* A full load, for the reason given in `LocaleSwitcher`. */}
                  <a href={localePath(locale)} hrefLang={locale}>
                    {notFound.backHome}
                  </a>
                </Button>
              </div>
            );
          })}
        </main>
      </body>
    </html>
  );
}
