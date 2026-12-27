import { localePath, locales, type Locale, type PageId } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { cn } from "@/lib/utils";

interface LocaleSwitcherProps {
  locale: Locale;
  /** Each language links to the same page. */
  page: PageId;
  dictionary: Dictionary["localeSwitcher"];
}

export function LocaleSwitcher({
  locale,
  page,
  dictionary,
}: LocaleSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={dictionary.label}
      className="inline-flex shrink-0 rounded-full border bg-background"
    >
      {locales.map((item) => (
        /*
         * A plain link, so each language is its own document. After a client
         * navigation, Back to an entry with a fragment keeps the wrong language,
         * as the App Router ignores `popstate` there.
         */
        <a
          key={item}
          href={localePath(item, page)}
          hrefLang={item}
          lang={item}
          aria-current={item === locale ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 min-w-11 pressable items-center justify-center rounded-full px-3 text-sm font-semibold",
            item === locale
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted hover:text-link",
          )}
        >
          {dictionary.short[item]}
          <span className="sr-only">, {dictionary.names[item]}</span>
        </a>
      ))}
    </div>
  );
}
