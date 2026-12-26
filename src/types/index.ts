import type { CategoryId, ContactChannelId } from "@/constants";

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
  category: CategoryId;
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
  id: CategoryId;
  name: string;
  description: string;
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
