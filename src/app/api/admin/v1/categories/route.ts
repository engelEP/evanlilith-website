import { CONTENT_TAGS } from "@/constants";
import {
  categoryCreate,
  type CategoryListResponse,
} from "@/contracts/admin-v1";
import { createCategory, listCategories } from "@/server/categories/categories";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { refreshSite } from "@/server/refresh-site";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: async (): Promise<CategoryListResponse> => ({
    categories: await listCategories(),
  }),
});

export const POST = adminRoute({
  input: categoryCreate,
  status: 201,
  handle: async ({ body, request }) => {
    const category = await createCategory(body);

    refreshSite(request, [CONTENT_TAGS.categories]);

    return category;
  },
});
