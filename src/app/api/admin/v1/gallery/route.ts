import { CONTENT_TAGS } from "@/constants";
import { galleryUpdate, type ImageListResponse } from "@/contracts/admin-v1";
import { listGallery, replaceGallery } from "@/server/gallery/gallery";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { refreshSite } from "@/server/refresh-site";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: async (): Promise<ImageListResponse> => ({
    images: await listGallery(),
  }),
});

export const PUT = adminRoute({
  input: galleryUpdate,
  handle: async ({ body, request }): Promise<ImageListResponse> => {
    await replaceGallery(body);
    refreshSite(request, [CONTENT_TAGS.gallery]);

    return { images: await listGallery() };
  },
});
