import { isLargeTile, tileClassName } from "@/components/catalog/mosaic";
import { cn } from "@/lib/utils";

/** Tiles drawn while a page arrives: one turn of the mosaic. */
const SKELETONS = 10;

/** Tiles that continue the mosaic from that place. */
export function SkeletonTiles({ from = 0 }: { from?: number }) {
  return Array.from({ length: SKELETONS }, (_, offset) => {
    const isLarge = isLargeTile(from + offset, from + SKELETONS, true);

    return (
      <li key={`skeleton-${offset}`} className={tileClassName(isLarge)}>
        <div className="flex h-full flex-col">
          <div
            className={cn(
              "aspect-4/5 skeleton rounded-card",
              isLarge && "md:aspect-auto md:flex-1",
            )}
          />
          <div className="mt-3 h-6 w-3/4 skeleton rounded-full" />
        </div>
      </li>
    );
  });
}
