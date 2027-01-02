import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

interface StickerProps extends ComponentProps<"div"> {
  /** Puts the border on its only child instead of on a new element. */
  asChild?: boolean;
  /** Adds a soft shadow, for what floats over the page. */
  raised?: boolean;
}

/**
 * Anything with the pink border of the site: the bar, the menus and their
 * cards. White glints run around it once when it appears, and while it is
 * pointed at or focused. Buttons wear the same border through `ui/button.tsx`.
 */
export function Sticker({
  asChild = false,
  raised = false,
  className,
  ...props
}: StickerProps) {
  const Comp = asChild ? Slot.Root : "div";

  return (
    <Comp
      data-slot="sticker"
      className={cn(
        "trim relative",
        // A child keeps its own transitions.
        !asChild && "transition-[box-shadow] duration-200",
        raised && "shadow-[0_10px_24px_-14px_var(--foreground)]",
        className,
      )}
      {...props}
    />
  );
}
