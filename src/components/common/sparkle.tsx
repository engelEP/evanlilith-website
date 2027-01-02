import { cn } from "@/lib/utils";

/** The four-point sparkle of the logo. Decorative. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 24 24"
      className={cn("fill-foreground", className)}
    >
      <path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z" />
    </svg>
  );
}
