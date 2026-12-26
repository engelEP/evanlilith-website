import { CONTENT_TAGS } from "@/constants";
import { productOrder, type ProductListResponse } from "@/contracts/admin-v1";
import { adminRoute } from "@/server/http/admin-route";
import { listProducts, orderProducts } from "@/server/products/products";
import { refreshSite } from "@/server/refresh-site";

export const PUT = adminRoute({
  input: productOrder,
  handle: async ({ body, request }): Promise<ProductListResponse> => {
    await orderProducts(body);
    refreshSite(request, [CONTENT_TAGS.products]);

    return { products: await listProducts({}) };
  },
});
