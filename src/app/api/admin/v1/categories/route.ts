import type { CategoryListResponse } from "@/contracts/admin-v1";
import { listCategories } from "@/server/categories";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: async (): Promise<CategoryListResponse> => ({
    categories: await listCategories(),
  }),
});
