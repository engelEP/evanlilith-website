import { CONTENT_TAGS } from "@/constants";
import { imageUpdate } from "@/contracts/admin-v1";
import { adminRoute } from "@/server/http/admin-route";
import { updateImage } from "@/server/images/images";
import { refreshSite } from "@/server/refresh-site";

export const PATCH = adminRoute({
  input: imageUpdate,
  handle: async ({ id, body, request }) => {
    const image = await updateImage(id, body);

    // A photo can be shown in any of them.
    refreshSite(request, Object.values(CONTENT_TAGS));

    return image;
  },
});
