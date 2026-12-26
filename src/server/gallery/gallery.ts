import "server-only";

import type { GalleryUpdate, ImageResponse } from "@/contracts/admin-v1";
import { getDb } from "@/server/db/client";
import { lock } from "@/server/db/lock";
import { assertImages } from "@/server/images/assert-images";
import { toImageResponse } from "@/server/images/image-response";

export async function listGallery(): Promise<ImageResponse[]> {
  const rows = await getDb().galleryItem.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    include: { image: true },
  });

  return rows.map(({ image }) => toImageResponse(image));
}

export async function replaceGallery({
  imageIds,
}: GalleryUpdate): Promise<void> {
  await getDb().$transaction(async (tx) => {
    await lock(tx, "site");
    await assertImages(tx, imageIds);
    await tx.galleryItem.deleteMany();
    await tx.galleryItem.createMany({
      data: imageIds.map((imageId, position) => ({ imageId, position })),
    });
  });
}
