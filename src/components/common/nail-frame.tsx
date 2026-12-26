import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface NailFrameProps {
  /** Size, position and outline width of the frame. */
  className?: string;
  /** Usually a `next/image` with `fill`. */
  children: ReactNode;
  /** Lets a parent animate the frame. */
  "data-fan-nail"?: boolean;
}

/** Nail-shaped window with an ink outline, for photos. */
export function NailFrame({ children, className, ...props }: NailFrameProps) {
  return (
    <div
      {...props}
      className={cn(
        "relative overflow-hidden rounded-[50%_50%_50%_50%/34%_34%_66%_66%] border-foreground bg-muted",
        className,
      )}
    >
      {children}
    </div>
  );
}
