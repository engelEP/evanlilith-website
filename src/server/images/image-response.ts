import "server-only";

import { env } from "@/config/env";
import { LOCAL_IMAGE_BASE } from "@/constants";
import type { ImageResponse } from "@/contracts/admin-v1";
import type { Image } from "@/generated/prisma/client";

export function toImageResponse(row: Image): ImageResponse {
  const base = env.storagePublicUrl ?? `${env.siteUrl}${LOCAL_IMAGE_BASE}`;

  return {
    id: row.id,
    url: `${base}/${row.path}`,
    width: row.width,
    height: row.height,
    alt: { es: row.altEs, en: row.altEn },
  };
}
