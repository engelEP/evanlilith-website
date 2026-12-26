import { CONTACT_CHANNEL_IDS, SECTION_IDS } from "@/constants";
import type { ContactChannel, ContactSettings } from "@/types";

const WHATSAPP_BASE_URL = "https://wa.me/";

/** Lists only the configured channels, in display order. */
export function buildContactChannels(
  settings: ContactSettings,
): ContactChannel[] {
  const { whatsappNumber, contactEmail } = settings;
  const candidates = [
    {
      id: CONTACT_CHANNEL_IDS.whatsapp,
      href: whatsappNumber && `${WHATSAPP_BASE_URL}${whatsappNumber}`,
    },
    {
      id: CONTACT_CHANNEL_IDS.email,
      href: contactEmail && `mailto:${contactEmail}`,
    },
    { id: CONTACT_CHANNEL_IDS.instagram, href: settings.instagramUrl },
    { id: CONTACT_CHANNEL_IDS.facebook, href: settings.facebookUrl },
    { id: CONTACT_CHANNEL_IDS.tiktok, href: settings.tiktokUrl },
  ];

  return candidates.flatMap(({ id, href }) => (href ? [{ id, href }] : []));
}

/** WhatsApp link with a prefilled message, or the contact section anchor. */
export function buildProductInquiryHref(
  whatsappNumber: string | undefined,
  message: string,
): string {
  return whatsappNumber
    ? `${WHATSAPP_BASE_URL}${whatsappNumber}?text=${encodeURIComponent(message)}`
    : `#${SECTION_IDS.contact}`;
}
