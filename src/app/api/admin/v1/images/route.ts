import { imageCreate, type ImageListResponse } from "@/contracts/admin-v1";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { createImage, listImages } from "@/server/images/images";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: async (): Promise<ImageListResponse> => ({
    images: await listImages(),
  }),
});

/** A new photo is not shown anywhere yet, so nothing needs a refresh. */
export const POST = adminRoute({
  input: imageCreate,
  status: 201,
  handle: ({ cms, body }) => createImage(cms, body),
});
