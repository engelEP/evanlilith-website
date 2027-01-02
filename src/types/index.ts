import type {
  ContactChannelId,
  PanelTheme,
  SECTION_IDS,
  SectionId,
} from "@/constants";

export type { PanelTheme };

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Price {
  amount: number;
  currency: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: ImageAsset;
  /** Id of its category. */
  category: string;
  featured: boolean;
  price?: Price;
}

/** A product with what the page resolves around it. */
export interface ProductListing {
  product: Product;
  inquiryHref: string;
  collectionName?: string;
}

/** What the catalog shows of a product. The rest is in its own page. */
export type CatalogItem = Pick<Product, "id" | "name" | "image">;

/** One page of the catalog. Without `nextCursor` it is the last one. */
export interface CatalogItemPage {
  items: CatalogItem[];
  nextCursor: string | null;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  theme: PanelTheme;
  images: ImageAsset[];
}

export interface GalleryItem {
  id: string;
  image: ImageAsset;
}

/** Contact data. A channel without a value is not shown. */
export interface ContactSettings {
  whatsappNumber?: string;
  contactEmail?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
}

/** The texts and contact data that can be edited, for one locale. */
export interface SiteSettings {
  contact: ContactSettings;
  heroTitle: string;
  heroText: string;
  aboutText: string;
}

export interface NavLink {
  href: string;
  label: string;
}

/** A section of the home page that the menus list. */
export interface NavSection extends NavLink {
  id: Exclude<SectionId, typeof SECTION_IDS.hero>;
}

/** A collection in the menus, with its first photo. */
export interface NavCollection extends NavLink {
  id: string;
  theme: PanelTheme;
  image?: ImageAsset;
}

/** A page of the site, with what its submenu lists. */
export interface NavPage extends NavLink {
  isCurrent: boolean;
  /** Names the button that opens the submenu. */
  submenuLabel: string;
  sections: readonly NavSection[];
  collections: readonly NavCollection[];
}

export interface ContactChannel {
  id: ContactChannelId;
  href: string;
}
