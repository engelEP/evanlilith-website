import { ProductGone } from "@/components/products/product-gone";
import { getDictionary } from "@/i18n/get-dictionary";

/** Next.js gives no parameters here, so the browser picks the language. */
export default function ProductNotFound() {
  return (
    <ProductGone
      texts={{
        es: getDictionary("es").catalog,
        en: getDictionary("en").catalog,
      }}
    />
  );
}
