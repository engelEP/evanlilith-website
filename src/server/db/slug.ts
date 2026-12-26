const MAX_LENGTH = 60;
/** For a name with no letters or digits of the Latin alphabet. */
const FALLBACK = "design";

export function slugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_LENGTH)
    .replace(/^-+|-+$/g, "");

  return slug || FALLBACK;
}

/** Adds a number when the slug is taken: `mariposa`, `mariposa-2`… */
export function freeSlug(base: string, taken: ReadonlySet<string>): string {
  let slug = base;

  for (let number = 2; taken.has(slug); number += 1) {
    slug = `${base}-${number}`;
  }

  return slug;
}
