import { FIELD_CODES, type FieldCode } from "@/contracts/admin-v1";

export interface PublishableProduct {
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  image: { altEs: string; altEn: string } | null;
}

/**
 * What a product still needs to be shown, by field. Used by the API before
 * publishing, and by the site to refuse a row that got around it.
 */
export function missingToPublish(
  product: PublishableProduct,
): Record<string, FieldCode> {
  const { image } = product;
  const texts: Record<string, string> = {
    "name.es": product.nameEs,
    "name.en": product.nameEn,
    "description.es": product.descriptionEs,
    "description.en": product.descriptionEn,
    ...(image
      ? { "image.alt.es": image.altEs, "image.alt.en": image.altEn }
      : { image: "" }),
  };

  return Object.fromEntries(
    Object.entries(texts)
      .filter(([, text]) => text.trim() === "")
      .map(([field]) => [field, FIELD_CODES.required]),
  );
}
