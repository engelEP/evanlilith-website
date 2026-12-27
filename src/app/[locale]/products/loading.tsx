import { MOSAIC_GRID } from "@/components/catalog/mosaic";
import { SkeletonTiles } from "@/components/catalog/skeleton-tiles";

export default function CatalogLoading() {
  return (
    <div aria-busy>
      <div className="mb-10 h-14 w-2/3 max-w-lg skeleton rounded-full" />
      <ul className={MOSAIC_GRID}>
        <SkeletonTiles />
      </ul>
    </div>
  );
}
