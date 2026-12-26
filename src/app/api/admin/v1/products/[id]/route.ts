import { CONTENT_TAGS } from "@/constants";
import { productUpdate } from "@/contracts/admin-v1";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { getProduct, updateProduct } from "@/server/products/products";
import { refreshSite } from "@/server/refresh-site";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: ({ id }) => getProduct(id),
});

export const PATCH = adminRoute({
  input: productUpdate,
  handle: async ({ id, body, request }) => {
    const product = await updateProduct(id, body);

    refreshSite(request, [CONTENT_TAGS.products]);

    return product;
  },
});
