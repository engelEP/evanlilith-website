import { ERROR_CODES, FIELD_CODES } from "@/contracts/admin-v1";
import type { Prisma } from "@/generated/prisma/client";
import { ApiError } from "@/server/http/api-error";

/** Refuses a list that names a photo that does not exist. */
export async function assertImages(
  tx: Prisma.TransactionClient,
  imageIds: readonly string[],
): Promise<void> {
  const found = await tx.image.count({ where: { id: { in: [...imageIds] } } });

  if (found !== imageIds.length) {
    throw new ApiError(
      ERROR_CODES.validationFailed,
      "One of the photos does not exist.",
      { imageIds: FIELD_CODES.invalid },
    );
  }
}
