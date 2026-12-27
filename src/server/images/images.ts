import "server-only";

import { randomUUID } from "node:crypto";

import type { CmsSettings } from "@/config/env";
import {
  ERROR_CODES,
  FIELD_CODES,
  type ImageCreate,
  type ImageFilter,
  type ImagePageResponse,
  type ImageResponse,
  type ImageUpdate,
  PHOTO_MAX_BYTES,
  type UploadCreate,
  type UploadResponse,
} from "@/contracts/admin-v1";
import { getDb } from "@/server/db/client";
import { ApiError } from "@/server/http/api-error";
import { toImageResponse } from "@/server/images/image-response";
import { processPhoto } from "@/server/images/process-photo";
import {
  StorageError,
  supabaseStorage,
} from "@/server/storage/supabase-storage";

const EXTENSIONS: Record<UploadCreate["contentType"], string> = {
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

function bucket({ supabaseUrl, supabaseSecretKey }: CmsSettings) {
  return supabaseStorage(supabaseUrl, supabaseSecretKey);
}

/** Turns a failure of the storage into an answer. It is logged by the caller. */
async function fromStorage<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    // Supabase answers 400 for a file that does not exist.
    if (error instanceof StorageError && [400, 404].includes(error.status)) {
      throw unusable();
    }

    console.error(
      "Photo storage:",
      error instanceof Error ? error.message : "unknown error",
    );
    throw new ApiError(
      ERROR_CODES.storageUnavailable,
      "The photos cannot be saved right now.",
    );
  }
}

function unusable(): ApiError {
  return new ApiError(
    ERROR_CODES.validationFailed,
    "The file is missing or is not a valid photo.",
    { uploadPath: FIELD_CODES.invalid },
  );
}

export async function createUpload(
  cms: CmsSettings,
  { contentType }: UploadCreate,
): Promise<UploadResponse> {
  const uploadPath = `uploads/${randomUUID()}.${EXTENSIONS[contentType]}`;
  const url = await fromStorage(() => bucket(cms).signUpload(uploadPath));

  return { uploadPath, url };
}

/** Checks and redraws an uploaded file, and keeps only the result. */
export async function createImage(
  cms: CmsSettings,
  { uploadPath, alt }: ImageCreate,
): Promise<ImageResponse> {
  const storage = bucket(cms);
  const upload = await fromStorage(() =>
    storage.readUpTo(uploadPath, PHOTO_MAX_BYTES),
  );
  const photo = upload && (await processPhoto(upload));

  if (!photo) {
    await discard(storage.remove(uploadPath));
    throw unusable();
  }

  // A new name each time, so no cache can keep showing an older photo.
  const path = `photos/${randomUUID()}.jpg`;

  await fromStorage(() => storage.write(path, photo.data));

  try {
    const row = await getDb().image.create({
      data: {
        path,
        width: photo.width,
        height: photo.height,
        altEs: alt.es,
        altEn: alt.en,
      },
    });

    return toImageResponse(row);
  } catch (error) {
    await discard(storage.remove(path));
    throw error;
  } finally {
    // The original may carry the location where it was taken.
    await discard(storage.remove(uploadPath));
  }
}

/** A file that stays behind is untidy, but no reason to fail. */
async function discard(removal: Promise<void>): Promise<void> {
  await removal.catch((error: unknown) => {
    console.error(
      "Photo storage:",
      error instanceof Error ? error.message : "unknown error",
    );
  });
}

/** One page of the uploaded photos, newest first, to choose from. */
export async function listImages({
  cursor,
  limit,
}: ImageFilter): Promise<ImagePageResponse> {
  // One more than asked, to know whether there is another page.
  const rows = await getDb().image.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const images = rows.slice(0, limit);

  return {
    images: images.map(toImageResponse),
    nextCursor: rows.length > limit ? (images.at(-1)?.id ?? null) : null,
  };
}

export async function updateImage(
  id: string,
  { alt }: ImageUpdate,
): Promise<ImageResponse> {
  const { count } = await getDb().image.updateMany({
    where: { id },
    data: { altEs: alt.es, altEn: alt.en },
  });
  const row = count > 0 && (await getDb().image.findUnique({ where: { id } }));

  if (!row) {
    throw new ApiError(ERROR_CODES.notFound, "Not found.");
  }

  return toImageResponse(row);
}
