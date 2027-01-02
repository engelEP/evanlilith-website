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

/** Items in each section of the home page. */
export const HOME_SECTION_MAX = 10;

/** Collections in the menus. The page of the products lists them all. */
export const NAV_COLLECTIONS_MAX = 6;

/** A multiple of the ten tiles after which the mosaic repeats. */
export const CATALOG_PAGE_SIZE = 20;

export const CATALOG_API_PATH = "/api/products";

/** Names the collection to show in the address of the catalog. */
export const COLLECTION_PARAM = "collection";

/** One cache tag per type of content, to refresh only what changed. */
export const CONTENT_TAGS = {
  products: "products",
  categories: "categories",
  gallery: "gallery",
  settings: "settings",
} as const;

/** Grounds of a collection panel. */
export const PANEL_THEMES = {
  lavender: "lavender",
  petal: "petal",
  mist: "mist",
  outline: "outline",
} as const;

export type PanelTheme = (typeof PANEL_THEMES)[keyof typeof PANEL_THEMES];

/** Where the photos of the repository are served from. */
export const LOCAL_IMAGE_BASE = "/images";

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
