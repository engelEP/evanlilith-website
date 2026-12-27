import { imageCreate, imageFilter } from "@/contracts/admin-v1";
import { adminRoute } from "@/server/http/admin-route";
import { createImage, listImages } from "@/server/images/images";

export const GET = adminRoute({
  input: imageFilter,
  handle: ({ body }) => listImages(body),
});

/** A new photo is not shown anywhere yet, so nothing needs a refresh. */
export const POST = adminRoute({
  input: imageCreate,
  status: 201,
  handle: ({ cms, body }) => createImage(cms, body),
});
