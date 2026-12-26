import type { ContactChannelId, PanelTheme } from "@/constants";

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

export interface ContactChannel {
  id: ContactChannelId;
  href: string;
}
