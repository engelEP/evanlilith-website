import { CONTENT_TAGS } from "@/constants";
import { categoryOrder, type CategoryListResponse } from "@/contracts/admin-v1";
import {
  listCategories,
  orderCategories,
} from "@/server/categories/categories";
import { adminRoute } from "@/server/http/admin-route";
import { refreshSite } from "@/server/refresh-site";

export const PUT = adminRoute({
  input: categoryOrder,
  handle: async ({ body, request }): Promise<CategoryListResponse> => {
    await orderCategories(body);
    refreshSite(request, [CONTENT_TAGS.categories]);

    return { categories: await listCategories() };
  },
});
