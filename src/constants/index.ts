export const MAIN_CONTENT_ID = "main-content";

/** Marks the very end of the page. */
export const PAGE_END_ID = "page-end";

export const SECTION_IDS = {
  hero: "hero",
  products: "products",
  collections: "collections",
  gallery: "gallery",
  about: "about",
  contact: "contact",
} as const;

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS];

export const CATEGORY_IDS = {
  raisedFlowers: "raised-flowers",
  paintedFlowers: "painted-flowers",
  landscapes: "landscapes",
  butterflies: "butterflies",
} as const;

export type CategoryId = (typeof CATEGORY_IDS)[keyof typeof CATEGORY_IDS];

export const CONTACT_CHANNEL_IDS = {
  whatsapp: "whatsapp",
  email: "email",
  instagram: "instagram",
  facebook: "facebook",
  tiktok: "tiktok",
} as const;

export type ContactChannelId =
  (typeof CONTACT_CHANNEL_IDS)[keyof typeof CONTACT_CHANNEL_IDS];

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Where the desktop layout starts: the `lg` breakpoint of Tailwind. */
export const DESKTOP_QUERY = "(min-width: 64rem)";

/** For links that leave the site. */
export const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

/** Marks the photo of a slide that also holds text, so only the photo fades. */
export const SLIDE_MEDIA_ATTRIBUTE = "data-slide-media";
