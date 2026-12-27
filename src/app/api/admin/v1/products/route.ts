import { CONTENT_TAGS } from "@/constants";
import { productCreate, productFilter } from "@/contracts/admin-v1";
import { adminRoute } from "@/server/http/admin-route";
import { createProduct, listProducts } from "@/server/products/products";
import { refreshSite } from "@/server/refresh-site";

export const GET = adminRoute({
  input: productFilter,
  handle: ({ body }) => listProducts(body),
});

export const POST = adminRoute({
  input: productCreate,
  status: 201,
  handle: async ({ body, request }) => {
    const product = await createProduct(body);

    refreshSite(request, [CONTENT_TAGS.products]);

    return product;
  },
});
