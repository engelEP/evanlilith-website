import "server-only";

import sharp from "sharp";

/** Longest side kept. `next/image` serves smaller versions from it. */
const MAX_SIDE = 1600;
const MIN_SIDE = 200;
/** Refuses small files that unpack into enormous pictures. */
const MAX_PIXELS = 50_000_000;
const QUALITY = 88;

function isJpeg(data: Buffer): boolean {
  return data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
}

function isWebp(data: Buffer): boolean {
  return (
    data.toString("latin1", 0, 4) === "RIFF" &&
    data.toString("latin1", 8, 12) === "WEBP"
  );
}

export interface ProcessedPhoto {
  data: Buffer;
  width: number;
  height: number;
}

/**
 * Draws the photo again as a JPEG. What is stored is therefore a real picture,
 * upright, not too large, and without the metadata of the phone, which can
 * include where it was taken. Returns nothing when the file is not usable.
 */
export async function processPhoto(
  data: Buffer,
): Promise<ProcessedPhoto | undefined> {
  // Checked first, so no other decoder ever sees the file.
  if (!isJpeg(data) && !isWebp(data)) {
    return undefined;
  }

  try {
    const { data: output, info } = await sharp(data, {
      limitInputPixels: MAX_PIXELS,
    })
      .autoOrient()
      .resize({
        width: MAX_SIDE,
        height: MAX_SIDE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    return Math.min(info.width, info.height) < MIN_SIDE
      ? undefined
      : { data: output, width: info.width, height: info.height };
  } catch {
    return undefined;
  }
}
