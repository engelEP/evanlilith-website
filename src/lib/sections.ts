import type { SectionId } from "@/constants";

/** In-page link to the element with that id. */
export function hashHref(id: string): string {
  return `#${id}`;
}

export function sectionHref(id: SectionId): string {
  return hashHref(id);
}

export function sectionHeadingId(id: SectionId): string {
  return `${id}-heading`;
}

/** The id an in-page link points at, or nothing for any other `href`. */
export function hashId(hash: string): string | undefined {
  return (hash.startsWith("#") && hash.slice(1)) || undefined;
}

/** The element an in-page link points at. Browser only. */
export function hashTarget(hash: string): HTMLElement | null {
  const id = hashId(hash);

  return id ? document.getElementById(id) : null;
}
