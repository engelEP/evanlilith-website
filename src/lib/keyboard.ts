type ModifierKeys = Pick<
  KeyboardEvent,
  "altKey" | "ctrlKey" | "metaKey" | "shiftKey"
>;

/** Such keys and clicks belong to the browser, as Alt+ArrowLeft goes back. */
export function hasModifierKey({
  altKey,
  ctrlKey,
  metaKey,
  shiftKey,
}: ModifierKeys): boolean {
  return altKey || ctrlKey || metaKey || shiftKey;
}

/** -1 is backwards, 1 is forwards. */
export type Direction = -1 | 1;

/** The way a horizontal arrow key points, or nothing for any other key. */
export function arrowDirection(key: string): Direction | undefined {
  if (key === "ArrowLeft") {
    return -1;
  }

  return key === "ArrowRight" ? 1 : undefined;
}
