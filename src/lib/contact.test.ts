import { describe, expect, it } from "vitest";

import { CONTACT_CHANNEL_IDS, SECTION_IDS } from "@/constants";
import { buildContactChannels, buildProductInquiryHref } from "@/lib/contact";

const PHONE = "10000000000";

describe("buildContactChannels", () => {
  it("lists nothing when no channel is configured", () => {
    expect(buildContactChannels({})).toEqual([]);
  });

  it("keeps only the configured channels, in display order", () => {
    const channels = buildContactChannels({
      instagramUrl: "https://example.com/profile",
      contactEmail: "hello@example.com",
      whatsappNumber: PHONE,
    });

    expect(channels).toEqual([
      { id: CONTACT_CHANNEL_IDS.whatsapp, href: `https://wa.me/${PHONE}` },
      { id: CONTACT_CHANNEL_IDS.email, href: "mailto:hello@example.com" },
      {
        id: CONTACT_CHANNEL_IDS.instagram,
        href: "https://example.com/profile",
      },
    ]);
  });
});

describe("buildProductInquiryHref", () => {
  it("falls back to the contact section without a number", () => {
    expect(buildProductInquiryHref(undefined, "Hi")).toBe(
      `#${SECTION_IDS.contact}`,
    );
  });

  it("encodes the message for WhatsApp", () => {
    const message = "Hola, me interesa “Flor & más”";
    const url = new URL(buildProductInquiryHref(PHONE, message));

    expect(url.pathname).toBe(`/${PHONE}`);
    expect(url.searchParams.get("text")).toBe(message);
  });
});
