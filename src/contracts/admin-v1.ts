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
  unexpected: "UNEXPECTED",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const FIELD_CODES = {
  required: "REQUIRED",
  invalid: "INVALID",
  tooLong: "TOO_LONG",
  unknown: "UNKNOWN",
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
export const CURRENCIES = ["USD", "NIO"] as const;

const NAME_MAX = 80;
const DESCRIPTION_MAX = 300;
const PRODUCTS_MAX = 500;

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

/** A new product is always a draft, and only needs a name and a collection. */
export const productCreate = z.strictObject({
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

/** Every product, whatever its status, in the wanted order. */
export const productOrder = z.strictObject({
  ids: z.array(id).max(PRODUCTS_MAX),
});

export const productFilter = z.strictObject({
  status: z.enum(PRODUCT_STATUSES).optional(),
});

export type ProductCreate = z.infer<typeof productCreate>;
export type ProductUpdate = z.infer<typeof productUpdate>;
export type ProductOrder = z.infer<typeof productOrder>;
export type ProductFilter = z.infer<typeof productFilter>;

const localized = z.object({ es: z.string(), en: z.string() });

const imageResponse = z.object({
  id,
  url: z.string(),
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

export const categoryListResponse = z.object({
  categories: z.array(z.object({ id, slug: z.string(), name: localized })),
});

export const configResponse = z.object({
  supabaseUrl: z.string(),
  supabasePublishableKey: z.string(),
});

export const meResponse = z.object({ id });

export type ProductResponse = z.infer<typeof productResponse>;
export type ProductListResponse = z.infer<typeof productListResponse>;
export type CategoryListResponse = z.infer<typeof categoryListResponse>;
export type ConfigResponse = z.infer<typeof configResponse>;
export type MeResponse = z.infer<typeof meResponse>;
