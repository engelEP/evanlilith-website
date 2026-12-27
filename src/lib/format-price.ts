import type { Locale } from "@/i18n/config";
import type { Price } from "@/types";

export function formatPrice(
  { amount, currency }: Price,
  locale: Locale,
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}
