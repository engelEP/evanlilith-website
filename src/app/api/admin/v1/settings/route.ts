import { CONTENT_TAGS } from "@/constants";
import { settingsUpdate } from "@/contracts/admin-v1";
import { adminRoute, NO_INPUT } from "@/server/http/admin-route";
import { refreshSite } from "@/server/refresh-site";
import { getSettings, updateSettings } from "@/server/settings/settings";

export const GET = adminRoute({ input: NO_INPUT, handle: () => getSettings() });

export const PATCH = adminRoute({
  input: settingsUpdate,
  handle: async ({ body, request }) => {
    const settings = await updateSettings(body);

    refreshSite(request, [CONTENT_TAGS.settings]);

    return settings;
  },
});
