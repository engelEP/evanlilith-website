import { Prisma } from "@/generated/prisma/client";

/* Letters of Spanish and its neighbors, each over the one without its accent. */
const ACCENTED = "áàâäãéèêëíìîïóòôöõúùûüñçÁÀÂÄÃÉÈÊËÍÌÎÏÓÒÔÖÕÚÙÛÜÑÇ";
const PLAIN = "aaaaaeeeeiiiiooooouuuuncaaaaaeeeeiiiiooooouuuunc";

/** The words to look for, as `withoutAccents` writes the texts. */
export function searchWords(typed: string): string[] {
  return typed
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

/** Plain Postgres: the `unaccent` extension would tie it to one that has it. */
export function withoutAccents(text: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`lower(translate(${text}, ${ACCENTED}, ${PLAIN}))`;
}
