import {
  PRODUCT_LAYOUT,
  PRODUCT_PHOTO,
} from "@/components/products/product-view";
import { cn } from "@/lib/utils";

export default function ProductLoading() {
  return (
    <div aria-busy>
      <div className="mb-6 h-6 w-48 skeleton rounded-full" />
      <div className={PRODUCT_LAYOUT}>
        <div className={cn(PRODUCT_PHOTO, "skeleton")} />
        <div className="flex flex-col gap-4">
          <div className="h-12 w-3/4 skeleton rounded-full" />
          <div className="h-8 w-40 skeleton rounded-full" />
          <div className="h-20 w-full skeleton rounded-2xl" />
          <div className="h-13 w-52 skeleton rounded-full" />
        </div>
      </div>
    </div>
  );
}
