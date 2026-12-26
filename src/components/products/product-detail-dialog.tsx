"use client";

import { useRef, useState, type ReactNode } from "react";

import { useCloseOnLink } from "@/components/common/use-close-on-link";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

interface ProductDetailDialogProps {
  triggerLabel: string;
  closeLabel: string;
  /** Visible text of the trigger. */
  trigger: ReactNode;
  /** Server-rendered detail, including the dialog title and description. */
  children: ReactNode;
}

/**
 * The trigger stretches over its closest positioned ancestor, which makes the
 * whole card clickable without nesting interactive elements.
 */
export function ProductDetailDialog({
  triggerLabel,
  closeLabel,
  trigger,
  children,
}: ProductDetailDialogProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { handleClick, handleCloseAutoFocus } = useCloseOnLink(() =>
    setOpen(false),
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        ref={triggerRef}
        aria-label={triggerLabel}
        className="cursor-pointer text-left after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:shadow-none! focus-visible:outline-none focus-visible:after:shadow-[0_0_0_7px_var(--background)] focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring focus-visible:after:outline-solid"
      >
        {trigger}
      </DialogTrigger>
      <DialogContent
        closeLabel={closeLabel}
        onClick={handleClick}
        onOpenAutoFocus={(event) => {
          // Focusing the first link would scroll past the photo on small screens.
          event.preventDefault();

          if (event.currentTarget instanceof HTMLElement) {
            event.currentTarget.focus();
          }
        }}
        onCloseAutoFocus={(event) => {
          if (!handleCloseAutoFocus(event)) {
            event.preventDefault();
            triggerRef.current?.focus({ preventScroll: true });
          }
        }}
        className="flex max-h-[calc(100dvh-2rem)] flex-col p-3 pt-14 sm:p-4 sm:pt-14 md:max-w-3xl"
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}
