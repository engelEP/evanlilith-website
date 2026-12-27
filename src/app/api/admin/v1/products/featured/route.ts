import type { ProductListResponse } from "@/contracts/admin-v1";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { listFeatured } from "@/server/products/products";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: async (): Promise<ProductListResponse> => ({
    products: await listFeatured(),
  }),
});
