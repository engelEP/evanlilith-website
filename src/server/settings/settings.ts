import "server-only";

import type { SettingsResponse, SettingsUpdate } from "@/contracts/admin-v1";
import type { SettingsRecord } from "@/data/records";
import { toSettingsRecord } from "@/data/rows";
import { defaultSettings } from "@/data/settings";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/server/db/client";
import { lock } from "@/server/db/lock";

/** The table never has more than this row. */
const SETTINGS_ID = 1;

function toResponse({ contact, texts }: SettingsRecord): SettingsResponse {
  return {
    contact: {
      whatsappNumber: contact.whatsappNumber ?? null,
      email: contact.contactEmail ?? null,
      instagramUrl: contact.instagramUrl ?? null,
      facebookUrl: contact.facebookUrl ?? null,
      tiktokUrl: contact.tiktokUrl ?? null,
    },
    texts,
  };
}

async function read(db: Prisma.TransactionClient): Promise<SettingsResponse> {
  const row = await db.siteSettings.findUnique({ where: { id: SETTINGS_ID } });

  return toResponse(row ? toSettingsRecord(row) : defaultSettings());
}

export async function getSettings(): Promise<SettingsResponse> {
  return read(getDb());
}

/**
 * The first edit saves everything the site was showing, together with the
 * change, so nothing else moves when the database takes over.
 */
export async function updateSettings(
  changes: SettingsUpdate,
): Promise<SettingsResponse> {
  return getDb().$transaction(async (tx) => {
    await lock(tx, "site");

    const current = await read(tx);
    const contact = { ...current.contact, ...changes.contact };
    const texts = { ...current.texts, ...changes.texts };
    const data = {
      whatsappNumber: contact.whatsappNumber,
      contactEmail: contact.email,
      instagramUrl: contact.instagramUrl,
      facebookUrl: contact.facebookUrl,
      tiktokUrl: contact.tiktokUrl,
      heroTitleEs: texts.heroTitle.es,
      heroTitleEn: texts.heroTitle.en,
      heroTextEs: texts.heroText.es,
      heroTextEn: texts.heroText.en,
      aboutTextEs: texts.aboutText.es,
      aboutTextEn: texts.aboutText.en,
    };

    await tx.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID, ...data },
      update: data,
    });

    return { contact, texts };
  });
}
