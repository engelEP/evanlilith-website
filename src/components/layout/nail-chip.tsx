import type { ComponentProps } from "react";

import { PageLink } from "@/components/common/page-link";
import { Sticker } from "@/components/common/sticker";
import { cn } from "@/lib/utils";

/** Size of the nail of a chip. */
export const CHIP_NAIL = "h-9 w-6 border-2";

/** Link of a menu: a nail and a name, inside a pill. */
export function NailChip({
  className,
  ...props
}: ComponentProps<typeof PageLink>) {
  return (
    <Sticker asChild>
      <PageLink
        className={cn(
          "flex min-h-13 pressable items-center gap-2 rounded-full bg-background pr-4 pl-3 text-[0.9375rem] font-semibold hover:bg-trim aria-[current]:not-hover:bg-primary",
          className,
        )}
        {...props}
      />
    </Sticker>
  );
}
