import "server-only";

import { env } from "@/config/env";
import { readSettings } from "@/data/database";
import type { SettingsRecord } from "@/data/records";
import { fromSource } from "@/data/source";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { SiteSettings } from "@/types";

/** What the site shows until somebody edits it: variables and dictionaries. */
export function defaultSettings(): SettingsRecord {
  const es = getDictionary("es");
  const en = getDictionary("en");

  return {
    contact: {
      whatsappNumber: env.whatsappNumber,
      contactEmail: env.contactEmail,
      instagramUrl: env.instagramUrl,
      facebookUrl: env.facebookUrl,
      tiktokUrl: env.tiktokUrl,
    },
    texts: {
      heroTitle: { es: es.hero.title, en: en.hero.title },
      heroText: { es: es.hero.text, en: en.hero.text },
      aboutText: { es: es.about.text, en: en.about.text },
    },
  };
}

export async function getSiteSettings(locale: Locale): Promise<SiteSettings> {
  const { records } = await fromSource<SettingsRecord | null>(
    null,
    readSettings,
  );
  const { contact, texts } = records ?? defaultSettings();

  return {
    contact,
    heroTitle: texts.heroTitle[locale],
    heroText: texts.heroText[locale],
    aboutText: texts.aboutText[locale],
  };
}
