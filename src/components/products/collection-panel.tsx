import { ArrowRight } from "lucide-react";

import { PageLink } from "@/components/common/page-link";
import { NailFan } from "@/components/products/nail-fan";
import { PANEL_THEMES } from "@/constants";
import type { PanelShape } from "@/lib/bento";
import { cn } from "@/lib/utils";
import type { Category, PanelTheme } from "@/types";

const PANEL_GROUNDS: Record<PanelTheme, string> = {
  [PANEL_THEMES.lavender]: "bg-brand",
  [PANEL_THEMES.petal]: "bg-accent",
  [PANEL_THEMES.mist]: "bg-secondary",
  [PANEL_THEMES.outline]: "border-foreground bg-background",
};

interface ShapeStyle {
  panel: string;
  name: string;
  description: string;
  fan: string;
}

const SIDE_BY_SIDE = "flex-row items-stretch gap-4";

const SHAPES: Record<PanelShape, ShapeStyle> = {
  large: {
    panel: "flex-col-reverse gap-6 lg:p-10",
    name: "text-[clamp(2.25rem,1.2rem+3.4vw,4rem)]",
    description: "max-w-sm text-lg",
    fan: "flex-auto py-4",
  },
  wide: {
    panel: SIDE_BY_SIDE,
    name: "text-2xl lg:text-4xl",
    description: "max-w-3xs",
    fan: "w-1/2 flex-none",
  },
  full: {
    panel: SIDE_BY_SIDE,
    name: "text-[clamp(1.75rem,1.2rem+3vw,3.5rem)]",
    description: "max-w-sm lg:text-lg",
    fan: "w-1/2 flex-none",
  },
  // Too narrow on phones for more than the name.
  small: {
    panel: "flex-col-reverse gap-4",
    name: "text-xl lg:text-2xl",
    description: "text-base max-lg:hidden",
    fan: "flex-auto py-1",
  },
};

interface CollectionPanelProps {
  category: Category;
  shape: PanelShape;
  /** The designs of the collection. */
  href: string;
}

/** The whole panel is the link of its name, which covers the photos too. */
export function CollectionPanel({
  category,
  shape,
  href,
}: CollectionPanelProps) {
  const style = SHAPES[shape];

  return (
    <article
      className={cn(
        "group/panel relative isolate flex h-full overflow-hidden rounded-card border-2 border-transparent p-5 text-foreground transition-[scale] duration-160 active:motion-safe:scale-[0.98] lg:p-7",
        PANEL_GROUNDS[category.theme],
        style.panel,
      )}
    >
      <div className="flex min-w-0 flex-1 items-end justify-between gap-3">
        <div className="min-w-0">
          <h3
            className={cn(
              "wrap-break-word hyphens-auto",
              style.name,
              "leading-[1.05]",
            )}
          >
            <PageLink
              href={href}
              className="after:absolute after:inset-0 after:z-20 after:rounded-card after:content-[''] focus-visible:shadow-none! focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-6 focus-visible:after:outline-ring focus-visible:after:outline-solid"
            >
              {category.name}
            </PageLink>
          </h3>
          <p className={cn("mt-2", style.description)}>
            {category.description}
          </p>
        </div>
        {shape === "large" ? (
          <ArrowRight
            aria-hidden
            className="mb-1 size-8 shrink-0 transition-[translate] motion-safe:group-hover/panel:translate-x-0.5"
          />
        ) : null}
      </div>
      <div className={cn("flex items-center", style.fan)}>
        <NailFan images={category.images} />
      </div>
    </article>
  );
}
