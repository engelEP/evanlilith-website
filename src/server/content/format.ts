/**
 * The export of the content: `content.json` and the photo files next to it.
 * It names no provider, so it can be imported anywhere.
 */
import "server-only";

import { z } from "zod";

import { PanelTheme, PublishStatus } from "@/generated/prisma/enums";
import { isPhotoPath } from "@/server/storage/photo-storage";

export const EXPORT_VERSION = 1;
export const EXPORT_FILE = "content.json";
export const EXPORT_PHOTOS = "photos";

const id = z.guid();
const date = z.iso.datetime();
const position = z.int();

const image = z.strictObject({
  id,
  path: z.string().refine(isPhotoPath, "Unsafe photo path"),
  width: z.int().positive(),
  height: z.int().positive(),
  altEs: z.string(),
  altEn: z.string(),
  createdAt: date,
  sha256: z.hash("sha256"),
});

const category = z.strictObject({
  id,
  slug: z.string().min(1),
  nameEs: z.string(),
  nameEn: z.string(),
  descriptionEs: z.string(),
  descriptionEn: z.string(),
  theme: z.enum(PanelTheme),
  position,
  updatedAt: date,
});

const categoryImage = z.strictObject({
  categoryId: id,
  imageId: id,
  position,
});

const product = z.strictObject({
  id,
  slug: z.string().min(1),
  nameEs: z.string(),
  nameEn: z.string(),
  descriptionEs: z.string(),
  descriptionEn: z.string(),
  // Text, so that no digit is lost.
  priceAmount: z
    .string()
    .regex(/^-?\d{1,8}(\.\d{1,2})?$/)
    .nullable(),
  priceCurrency: z.string().length(3).nullable(),
  featured: z.boolean(),
  status: z.enum(PublishStatus),
  position,
  categoryId: id,
  imageId: id.nullable(),
  createdAt: date,
  updatedAt: date,
});

const galleryItem = z.strictObject({ id, imageId: id, position });

const optionalText = z.string().nullable();

const settings = z.strictObject({
  id: z.int(),
  whatsappNumber: optionalText,
  contactEmail: optionalText,
  instagramUrl: optionalText,
  facebookUrl: optionalText,
  tiktokUrl: optionalText,
  heroTitleEs: z.string(),
  heroTitleEn: z.string(),
  heroTextEs: z.string(),
  heroTextEn: z.string(),
  aboutTextEs: z.string(),
  aboutTextEn: z.string(),
  updatedAt: date,
});

export const contentExport = z.strictObject({
  version: z.literal(EXPORT_VERSION),
  images: z.array(image),
  categories: z.array(category),
  categoryImages: z.array(categoryImage),
  products: z.array(product),
  gallery: z.array(galleryItem),
  /** Empty until the first edit, and in exports made before it existed. */
  settings: z.array(settings).max(1).default([]),
});

export type ContentExport = z.infer<typeof contentExport>;
