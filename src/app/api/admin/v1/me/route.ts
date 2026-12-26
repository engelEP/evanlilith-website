import type { MeResponse } from "@/contracts/admin-v1";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";

export const GET = adminRoute({
  input: NO_INPUT,
  handle: ({ cms }): MeResponse => ({ id: cms.adminUserId }),
});
