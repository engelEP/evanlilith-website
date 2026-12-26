import { imageCreate } from "@/contracts/admin-v1";
import { adminRoute } from "@/server/http/admin-route";
import { createImage } from "@/server/images/images";

/** A new photo is not shown anywhere yet, so nothing needs a refresh. */
export const POST = adminRoute({
  input: imageCreate,
  status: 201,
  handle: ({ cms, body }) => createImage(cms, body),
});
