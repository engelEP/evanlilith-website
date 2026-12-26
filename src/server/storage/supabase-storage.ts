import "server-only";

import path from "node:path";

import { isLocalHost } from "@/lib/local-host";
import {
  assertPhotoPath,
  type PhotoStorage,
} from "@/server/storage/photo-storage";

const PHOTO_BUCKET = "site-images";

const TIMEOUT_MS = 60_000;

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

/** Supabase Storage over HTTP, without the SDK. */
export function supabaseStorage(
  projectUrl: string,
  secretKey: string,
): PhotoStorage {
  const url = URL.canParse(projectUrl) ? new URL(projectUrl) : undefined;

  // The key must not travel unencrypted.
  if (!url || !(url.protocol === "https:" || isLocalHost(url.hostname))) {
    throw new Error("Invalid SUPABASE_URL: expected an https URL.");
  }

  async function request(photo: string, init: RequestInit): Promise<Response> {
    assertPhotoPath(photo);
    const encoded = photo.split("/").map(encodeURIComponent).join("/");
    const response = await fetch(
      new URL(`/storage/v1/object/${PHOTO_BUCKET}/${encoded}`, url),
      {
        ...init,
        // The new secret keys are not tokens: they go in `apikey` only.
        headers: { ...init.headers, apikey: secretKey },
        redirect: "error",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 200);

      throw new Error(
        `Storage answered ${response.status} for "${photo}": ${detail.replaceAll(secretKey, "[key]")}`,
      );
    }

    return response;
  }

  return {
    description: `bucket ${PHOTO_BUCKET} at ${url.host}`,
    isLocal: isLocalHost(url.hostname),
    async read(photo) {
      const response = await request(photo, { method: "GET" });

      return Buffer.from(await response.arrayBuffer());
    },
    async write(photo, data) {
      const type = CONTENT_TYPES[path.extname(photo).toLowerCase()];

      if (!type) {
        throw new Error(`Unsupported photo type: "${photo}"`);
      }

      await request(photo, {
        method: "POST",
        // A second run of an import uploads the same files again.
        headers: { "content-type": type, "x-upsert": "true" },
        body: new Uint8Array(data),
      });
    },
  };
}
