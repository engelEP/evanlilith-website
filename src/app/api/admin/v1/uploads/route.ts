import { uploadCreate } from "@/contracts/admin-v1";
import { adminRoute } from "@/server/http/admin-route";
import { createUpload } from "@/server/images/images";

export const POST = adminRoute({
  input: uploadCreate,
  status: 201,
  handle: ({ cms, body }) => createUpload(cms, body),
});
