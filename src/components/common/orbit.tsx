import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * The orbit of the logo, drawn around (953, 300). The back half is a thin line
 * and the front half a tapered band, so something can sit between them.
 */
const ORBIT_TILT = "rotate(-14 953 300)";
const BACK_PATH = "M648 300a305 92 0 0 1 610 0";
const FRONT_PATH = "M648 300a305 92 0 0 0 610 0q-20 74-305 78q-285-4-305-78";
/*
 * Middle of the front band, right to left, continuing the back half. The short
 * straight ends also uncover the pointed joins at both tips.
 */
const FRONT_CENTER_PATH = "M1258 280v20a305 85 0 0 1-610 0v-20";
/** Wide enough to uncover the whole band. */
const REVEAL_WIDTH = 60;

interface OrbitLayerProps {
  viewBox: string;
  className?: string;
  children: ReactNode;
}

/** Decorative SVG layer that fills its positioned parent. */
export function OrbitLayer({ viewBox, className, children }: OrbitLayerProps) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={viewBox}
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        className,
      )}
    >
      {children}
    </svg>
  );
}

export function OrbitBack() {
  return (
    <path
      data-orbit="back"
      transform={ORBIT_TILT}
      d={BACK_PATH}
      pathLength={1}
      fill="none"
      strokeWidth="5"
      className="stroke-foreground"
    />
  );
}

interface OrbitFrontProps {
  /**
   * Unique id of a mask that uncovers the band as it is drawn. Only for the
   * orbit that animates; without it the band is painted as it is.
   */
  revealId?: string;
}

export function OrbitFront({ revealId }: OrbitFrontProps) {
  return (
    <g transform={ORBIT_TILT}>
      {revealId ? (
        <mask
          id={revealId}
          maskUnits="userSpaceOnUse"
          x="600"
          y="200"
          width="710"
          height="240"
        >
          <path
            data-orbit="front-mask"
            d={FRONT_CENTER_PATH}
            pathLength={1}
            fill="none"
            stroke="white"
            strokeWidth={REVEAL_WIDTH}
          />
        </mask>
      ) : null}
      <path
        d={FRONT_PATH}
        strokeWidth="5"
        mask={revealId ? `url(#${revealId})` : undefined}
        className="fill-foreground stroke-foreground"
      />
    </g>
  );
}
