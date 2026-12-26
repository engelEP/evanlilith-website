import { NailFan } from "@/components/products/nail-fan";
import {
  CATEGORY_IDS,
  type CategoryId,
  SLIDE_MEDIA_ATTRIBUTE,
} from "@/constants";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

/* Neighbors differ, also between the last and the first panel of the loop. */
const PANEL_GROUNDS: Record<CategoryId, string> = {
  [CATEGORY_IDS.raisedFlowers]: "bg-brand",
  [CATEGORY_IDS.paintedFlowers]: "bg-accent",
  [CATEGORY_IDS.landscapes]: "bg-secondary",
  [CATEGORY_IDS.butterflies]: "border-foreground bg-background",
};

/** Informative only: categories have no destination, so no link affordance. */
export function CollectionPanel({ category }: { category: Category }) {
  return (
    <article
      className={cn(
        "group/panel flex h-full flex-col-reverse justify-end gap-6 overflow-hidden rounded-card border-2 border-transparent px-4 py-8 text-foreground sm:px-8 md:grid md:min-h-112 md:grid-cols-[2fr_3fr] md:items-center md:p-10 lg:min-h-120 lg:p-14",
        PANEL_GROUNDS[category.id],
      )}
    >
      <div className="md:self-end">
        <h3 className="text-[clamp(2.25rem,1.2rem+3.4vw,4rem)] leading-[1.05]">
          {category.name}
        </h3>
        <p className="mt-3 max-w-xs text-lg text-pretty">
          {category.description}
        </p>
      </div>
      <div
        {...{ [SLIDE_MEDIA_ATTRIBUTE]: true }}
        className="flex min-h-56 items-center py-3 md:min-h-0"
      >
        <NailFan images={category.images} />
      </div>
    </article>
  );
}
