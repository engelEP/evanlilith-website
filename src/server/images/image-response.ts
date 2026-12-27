import "server-only";

import { env } from "@/config/env";
import { LOCAL_IMAGE_BASE } from "@/constants";
import type { ImageResponse } from "@/contracts/admin-v1";
import type { Image } from "@/generated/prisma/client";

/** One of the widths that Next.js makes. Enough for a third of a phone. */
const THUMBNAIL_WIDTH = 384;
const THUMBNAIL_QUALITY = 75;

/** The photo made small by the site, which keeps the result. */
function toThumbnailUrl(path: string): string {
  const source = `${env.storagePublicUrl ?? LOCAL_IMAGE_BASE}/${path}`;
  const query = new URLSearchParams({
    url: source,
    w: String(THUMBNAIL_WIDTH),
    q: String(THUMBNAIL_QUALITY),
  });

  return `${env.siteUrl}/_next/image?${query}`;
}

export function toImageResponse(row: Image): ImageResponse {
  const base = env.storagePublicUrl ?? `${env.siteUrl}${LOCAL_IMAGE_BASE}`;

  return {
    id: row.id,
    url: `${base}/${row.path}`,
    thumbnailUrl: toThumbnailUrl(row.path),
    width: row.width,
    height: row.height,
    alt: { es: row.altEs, en: row.altEn },
  };
}
