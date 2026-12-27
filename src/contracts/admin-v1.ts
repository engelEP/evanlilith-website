/**
 * Requests and responses of the admin API, version 1. The Android app keeps a
 * copy of this file, so it depends on zod only. Compatible changes only.
 */
import { z } from "zod";

export const ERROR_CODES = {
  invalidJson: "INVALID_JSON",
  validationFailed: "VALIDATION_FAILED",
  unauthenticated: "UNAUTHENTICATED",
  forbidden: "FORBIDDEN",
  notFound: "NOT_FOUND",
  notPublishable: "NOT_PUBLISHABLE",
  conflict: "CONFLICT",
  tooLarge: "TOO_LARGE",
  unsupportedMediaType: "UNSUPPORTED_MEDIA_TYPE",
  cmsDisabled: "CMS_DISABLED",
  authUnavailable: "AUTH_UNAVAILABLE",
  storageUnavailable: "STORAGE_UNAVAILABLE",
  unexpected: "UNEXPECTED",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const FIELD_CODES = {
  required: "REQUIRED",
  invalid: "INVALID",
  tooLong: "TOO_LONG",
  unknown: "UNKNOWN",
  inUse: "IN_USE",
  /** No more of these are allowed, such as featured products. */
  limit: "LIMIT",
} as const;

export type FieldCode = (typeof FIELD_CODES)[keyof typeof FIELD_CODES];

export interface ErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    /** By path, such as `name.en`. */
    fields?: Record<string, FieldCode>;
  };
}

export const PRODUCT_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export const CURRENCIES = ["USD", "MXN"] as const;

const NAME_MAX = 80;
const DESCRIPTION_MAX = 300;
const CATEGORIES_MAX = 500;
/** Products on the home page. An archived one takes no place. */
export const FEATURED_MAX = 10;
const PAGE_SIZE = 30;
const PAGE_SIZE_MAX = 60;
const ALT_MAX = 200;
const TEXT_MAX = 400;
const GALLERY_MAX = 60;

export const PANEL_THEMES = ["LAVENDER", "PETAL", "MIST", "OUTLINE"] as const;
/** Photos of the fan of a collection, left to right. */
export const COLLECTION_PHOTOS_MAX = 3;

/** Largest file that can be uploaded. */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/webp"] as const;

/** One line: no line breaks or other control characters. */
const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^\P{Cc}*$/u);

const id = z.guid();
const name = line(NAME_MAX);
const description = line(DESCRIPTION_MAX);

const price = z.strictObject({
  /** Text, so that no digit is lost: up to two decimals. */
  amount: z.string().regex(/^\d{1,8}(\.\d{1,2})?$/),
  currency: z.enum(CURRENCIES),
});

const editable = {
  description: z
    .strictObject({ es: description.optional(), en: description.optional() })
    .optional(),
  price: price.nullable().optional(),
  featured: z.boolean().optional(),
  imageId: id.nullable().optional(),
};

/**
 * Chosen by the app when it starts a new item. Sending the same one again
 * updates that item instead of making another, so a lost answer is safe to repeat.
 */
const newId = id.optional();

/** A new product is always a draft, and only needs a name and a collection. */
export const productCreate = z.strictObject({
  id: newId,
  name: z.strictObject({ es: name.min(1), en: name.optional() }),
  categoryId: id,
  ...editable,
});

/** Only the fields that change. `null` removes a price or a photo. */
export const productUpdate = z
  .strictObject({
    name: z
      .strictObject({ es: name.min(1).optional(), en: name.optional() })
      .optional(),
    categoryId: id.optional(),
    status: z.enum(PRODUCT_STATUSES).optional(),
    ...editable,
  })
  .refine((value) => Object.keys(value).length > 0);

/** Every featured product that is not archived, in the wanted order. */
export const productOrder = z.strictObject({
  ids: z.array(id).max(FEATURED_MAX),
});

const page = {
  /** `nextCursor` of the page before. */
  cursor: id.optional(),
  limit: z.coerce.number().int().min(1).max(PAGE_SIZE_MAX).default(PAGE_SIZE),
};

export const productFilter = z.strictObject({
  status: z.enum(PRODUCT_STATUSES).optional(),
  /** Every word has to be in one of the names. Accents do not count. */
  search: line(NAME_MAX).optional(),
  ...page,
});

export const imageFilter = z.strictObject(page);

export const uploadCreate = z.strictObject({
  contentType: z.enum(PHOTO_TYPES),
});

const alt = z.strictObject({
  es: line(ALT_MAX).min(1),
  en: line(ALT_MAX).min(1),
});

/** Turns an uploaded file into a photo of the site. */
export const imageCreate = z.strictObject({
  uploadPath: z.string().regex(/^uploads\/[\da-f-]{36}\.(jpg|webp)$/),
  alt,
});

export const imageUpdate = z.strictObject({ alt });

const unique = (ids: string[]) =>
  new Set(ids.map((item) => item.toLowerCase())).size === ids.length;

const collectionPhotos = z
  .array(id)
  .min(1)
  .max(COLLECTION_PHOTOS_MAX)
  .refine(unique);

const fullText = (max: number) =>
  z.strictObject({ es: line(max).min(1), en: line(max).min(1) });

/** Collections have no drafts, so they are always complete. */
export const categoryCreate = z.strictObject({
  id: newId,
  name: fullText(NAME_MAX),
  description: fullText(DESCRIPTION_MAX),
  theme: z.enum(PANEL_THEMES),
  imageIds: collectionPhotos,
});

export const categoryUpdate = categoryCreate
  .omit({ id: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0);

/** Every collection, in the wanted order. */
export const categoryOrder = z.strictObject({
  ids: z.array(id).max(CATEGORIES_MAX),
});

/** The whole gallery, in order. */
export const galleryUpdate = z.strictObject({
  imageIds: z.array(id).min(1).max(GALLERY_MAX).refine(unique),
});

const profile = z
  .url({ protocol: /^https$/ })
  .max(300)
  .nullable();

const contact = z.strictObject({
  /** Digits only, with the country code. */
  whatsappNumber: z
    .string()
    .regex(/^\d{8,15}$/)
    .nullable(),
  email: z.email().max(200).nullable(),
  instagramUrl: profile,
  facebookUrl: profile,
  tiktokUrl: profile,
});

const texts = z.strictObject({
  heroTitle: fullText(NAME_MAX),
  heroText: fullText(TEXT_MAX),
  aboutText: fullText(TEXT_MAX),
});

/** Only what changes. `null` hides a contact channel. */
export const settingsUpdate = z
  .strictObject({
    contact: contact.partial().optional(),
    texts: texts.partial().optional(),
  })
  .refine((value) => Object.keys(value).length > 0);

export type CategoryCreate = z.infer<typeof categoryCreate>;
export type CategoryUpdate = z.infer<typeof categoryUpdate>;
export type CategoryOrder = z.infer<typeof categoryOrder>;
export type GalleryUpdate = z.infer<typeof galleryUpdate>;
export type SettingsUpdate = z.infer<typeof settingsUpdate>;
export type UploadCreate = z.infer<typeof uploadCreate>;
export type ImageCreate = z.infer<typeof imageCreate>;
export type ImageUpdate = z.infer<typeof imageUpdate>;
export type ProductCreate = z.infer<typeof productCreate>;
export type ProductUpdate = z.infer<typeof productUpdate>;
export type ProductOrder = z.infer<typeof productOrder>;
export type ProductFilter = z.infer<typeof productFilter>;
export type ImageFilter = z.infer<typeof imageFilter>;

const localized = z.object({ es: z.string(), en: z.string() });

/** Send the file to `url` with PUT and the same content type. It works once. */
export const uploadResponse = z.object({
  uploadPath: z.string(),
  url: z.string(),
});

export const imageResponse = z.object({
  id,
  url: z.string(),
  /** Small, for lists. */
  thumbnailUrl: z.string(),
  width: z.number(),
  height: z.number(),
  alt: localized,
});

export const productResponse = z.object({
  id,
  slug: z.string(),
  name: localized,
  description: localized,
  price: z.object({ amount: z.string(), currency: z.string() }).nullable(),
  featured: z.boolean(),
  status: z.enum(PRODUCT_STATUSES),
  categoryId: id,
  image: imageResponse.nullable(),
  updatedAt: z.iso.datetime(),
});

export const productListResponse = z.object({
  products: z.array(productResponse),
});

/** Newest first. Without a `nextCursor`, it is the last page. */
export const productPageResponse = productListResponse.extend({
  nextCursor: id.nullable(),
});

export const categoryResponse = z.object({
  id,
  slug: z.string(),
  name: localized,
  description: localized,
  theme: z.enum(PANEL_THEMES),
  images: z.array(imageResponse),
  /** Of any status. */
  productCount: z.number(),
});

export const categoryListResponse = z.object({
  categories: z.array(categoryResponse),
});

/** The photos of the gallery, in order. */
export const imageListResponse = z.object({ images: z.array(imageResponse) });

/** Uploaded photos, newest first. */
export const imagePageResponse = imageListResponse.extend({
  nextCursor: id.nullable(),
});

export const settingsResponse = z.object({ contact, texts });

export const configResponse = z.object({
  supabaseUrl: z.string(),
  supabasePublishableKey: z.string(),
});

export const meResponse = z.object({ id });

export type UploadResponse = z.infer<typeof uploadResponse>;
export type ImageResponse = z.infer<typeof imageResponse>;
export type ProductResponse = z.infer<typeof productResponse>;
export type ProductListResponse = z.infer<typeof productListResponse>;
export type ProductPageResponse = z.infer<typeof productPageResponse>;
export type CategoryResponse = z.infer<typeof categoryResponse>;
export type ImageListResponse = z.infer<typeof imageListResponse>;
export type ImagePageResponse = z.infer<typeof imagePageResponse>;
export type SettingsResponse = z.infer<typeof settingsResponse>;
export type CategoryListResponse = z.infer<typeof categoryListResponse>;
export type ConfigResponse = z.infer<typeof configResponse>;
export type MeResponse = z.infer<typeof meResponse>;
