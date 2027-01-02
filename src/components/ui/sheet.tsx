"use client";

import { XIcon } from "lucide-react";
import { Dialog as SheetPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

/*
 * One duration for the exit transition and for the animation that keeps the
 * element mounted meanwhile: a shorter hold would cut the exit.
 */
const EXIT_CLASSES =
  "[--exit-duration:200ms] data-[state=closed]:animate-[presence-hold_var(--exit-duration)] data-[state=closed]:duration-(--exit-duration)";

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-foreground/60 transition-opacity duration-280 ease-drawer data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0 starting:opacity-0",
        EXIT_CLASSES,
        className,
      )}
      {...props}
    />
  );
}

function SheetContent({
  className,
  children,
  closeLabel,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  /** Accessible name of the close button, in the page language. */
  closeLabel: string;
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          // Slides with movement allowed, only fades without it.
          "fixed inset-y-0 right-0 z-50 flex h-full w-3/4 flex-col gap-4 border-l bg-background shadow-sm transition-[translate,opacity] duration-280 ease-drawer motion-safe:data-[state=closed]:translate-x-full motion-reduce:duration-160 motion-reduce:data-[state=closed]:opacity-0 sm:max-w-sm motion-safe:starting:translate-x-full motion-reduce:starting:opacity-0",
          EXIT_CLASSES,
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close
          data-slot="sheet-close"
          className="trim absolute top-3 right-3 inline-flex size-11 pressable cursor-pointer items-center justify-center rounded-full bg-background text-foreground hover:bg-trim"
        >
          <XIcon aria-hidden className="size-5" />
          <span className="sr-only">{closeLabel}</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  );
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-semibold text-foreground", className)}
      {...props}
    />
  );
}

export { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle };
