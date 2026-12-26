import { ERROR_CODES, FIELD_CODES } from "@/contracts/admin-v1";
import { ApiError } from "@/server/http/api-error";

/**
 * The ids in their new order, as the database writes them. Refuses a list that
 * repeats, misses or invents any: the app was looking at an old one.
 */
export function completeOrder(
  ids: readonly string[],
  rows: readonly { id: string }[],
): string[] {
  const known = new Set(rows.map(({ id }) => id));
  const wanted = new Set(ids.map((id) => id.toLowerCase()));

  if (
    wanted.size !== ids.length ||
    wanted.size !== known.size ||
    [...wanted].some((id) => !known.has(id))
  ) {
    throw new ApiError(
      ERROR_CODES.conflict,
      "The list has changed. Load it again.",
      { ids: FIELD_CODES.invalid },
    );
  }

  return [...wanted];
}
