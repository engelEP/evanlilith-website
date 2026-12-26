import "server-only";

import path from "node:path";

import { isLocalHost } from "@/lib/local-host";
import {
  assertPhotoPath,
  type PhotoStorage,
} from "@/server/storage/photo-storage";

const PHOTO_BUCKET = "site-images";
const API = "/storage/v1";

const TIMEOUT_MS = 60_000;

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

/** Storage answered with an error. The message holds no credentials. */
export class StorageError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface BucketStorage extends PhotoStorage {
  /** Like `read`, but gives up on a file over the limit. */
  readUpTo(path: string, maxBytes: number): Promise<Buffer | undefined>;
  remove(path: string): Promise<void>;
  /** An address that accepts one upload to that path, without other keys. */
  signUpload(path: string): Promise<string>;
}

/** Supabase Storage over HTTP, without the SDK. */
export function supabaseStorage(
  projectUrl: string,
  secretKey: string,
): BucketStorage {
  const url = URL.canParse(projectUrl) ? new URL(projectUrl) : undefined;

  // The key must not travel unencrypted.
  if (!url || !(url.protocol === "https:" || isLocalHost(url.hostname))) {
    throw new Error("Invalid SUPABASE_URL: expected an https URL.");
  }

  async function request(
    photo: string,
    init: RequestInit,
    action = "",
  ): Promise<Response> {
    assertPhotoPath(photo);
    const encoded = photo.split("/").map(encodeURIComponent).join("/");
    const response = await fetch(
      new URL(`${API}/object/${action}${PHOTO_BUCKET}/${encoded}`, url),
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

      throw new StorageError(
        response.status,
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
    async readUpTo(photo, maxBytes) {
      const response = await request(photo, { method: "GET" });
      const chunks: Uint8Array[] = [];
      let size = 0;

      for await (const chunk of response.body ?? []) {
        size += chunk.byteLength;

        if (size > maxBytes) {
          return undefined;
        }

        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    },
    async remove(photo) {
      await request(photo, { method: "DELETE" });
    },
    async signUpload(photo) {
      const response = await request(photo, { method: "POST" }, "upload/sign/");
      const signed: unknown = await response.json();

      if (
        typeof signed !== "object" ||
        signed === null ||
        !("url" in signed) ||
        typeof signed.url !== "string"
      ) {
        throw new StorageError(502, "Storage did not return an address.");
      }

      return new URL(`${API}${signed.url}`, url).toString();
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
