import { Prisma } from "@/generated/prisma/client";

/* Letters of Spanish and its neighbors, each over the one without its accent. */
const ACCENTED = "áàâäãéèêëíìîïóòôöõúùûüñçÁÀÂÄÃÉÈÊËÍÌÎÏÓÒÔÖÕÚÙÛÜÑÇ";
const PLAIN = "aaaaaeeeeiiiiooooouuuuncaaaaaeeeeiiiiooooouuuunc";

/**
 * `plainText` in SQL. Plain Postgres: the `unaccent` extension would tie the
 * database to one that has it.
 */
export function withoutAccents(text: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`lower(translate(${text}, ${ACCENTED}, ${PLAIN}))`;
}
