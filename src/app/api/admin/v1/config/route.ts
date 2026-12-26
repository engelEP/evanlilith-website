import type { ConfigResponse } from "@/contracts/admin-v1";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";

/** Where the app signs in. Public: it is needed before there is a session. */
export const GET = adminRoute({
  isPublic: true,
  input: NO_INPUT,
  handle: ({ cms }): ConfigResponse => ({
    supabaseUrl: cms.supabaseUrl,
    supabasePublishableKey: cms.supabasePublishableKey,
  }),
});
