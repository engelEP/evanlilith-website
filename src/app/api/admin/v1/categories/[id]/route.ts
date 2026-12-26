import { CONTENT_TAGS } from "@/constants";
import { categoryUpdate } from "@/contracts/admin-v1";
import { deleteCategory, updateCategory } from "@/server/categories/categories";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { refreshSite } from "@/server/refresh-site";

export const PATCH = adminRoute({
  input: categoryUpdate,
  handle: async ({ id, body, request }) => {
    const category = await updateCategory(id, body);

    // Each product shows the name of its collection.
    refreshSite(request, [CONTENT_TAGS.categories, CONTENT_TAGS.products]);

    return category;
  },
});

export const DELETE = adminRoute({
  input: NO_INPUT,
  handle: async ({ id, request }) => {
    await deleteCategory(id);
    refreshSite(request, [CONTENT_TAGS.categories]);

    return {};
  },
});
