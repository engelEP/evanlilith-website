import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import type { Direction } from "@/lib/keyboard";
import { cn } from "@/lib/utils";

type ArrowButtonProps = Omit<
  ComponentProps<typeof Button>,
  "children" | "asChild"
> & {
  direction: Direction;
  /** Accessible name in the page language. */
  label: string;
};

/** Previous or next control. The arrow nudges its way on hover. */
export function ArrowButton({
  direction,
  label,
  className,
  ...props
}: ArrowButtonProps) {
  const Arrow = direction === -1 ? ArrowLeft : ArrowRight;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      // `aria-disabled` rather than `disabled`, so reaching an end keeps focus.
      className={cn(
        "group/control aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-background",
        className,
      )}
      {...props}
    >
      <Arrow
        aria-hidden
        className={cn(
          "transition-[translate]",
          direction === -1
            ? "motion-safe:group-not-aria-disabled/control:group-hover/control:-translate-x-0.5"
            : "motion-safe:group-not-aria-disabled/control:group-hover/control:translate-x-0.5",
        )}
      />
      <span className="sr-only">{label}</span>
    </Button>
  );
}
