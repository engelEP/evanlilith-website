import { MOSAIC_GRID } from "@/components/catalog/mosaic";
import { SkeletonTiles } from "@/components/catalog/product-catalog";
import { PAGE_CONTAINER } from "@/lib/class-names";
import { cn } from "@/lib/utils";

/** Shown at once when the visitor comes from another page of the site. */
export default function CatalogLoading() {
  return (
    <>
      <div className="h-(--navbar-height)" />
      <div aria-busy className={cn(PAGE_CONTAINER, "py-12 lg:py-16")}>
        <div className="mb-10 h-14 w-2/3 max-w-lg skeleton rounded-full" />
        <ul className={MOSAIC_GRID}>
          <SkeletonTiles />
        </ul>
      </div>
    </>
  );
}
