import { Photo } from "@/components/common/photo";
import type { ImageAsset } from "@/types";

/** Small photos are never enlarged beyond this factor. */
const MAX_UPSCALE = 2;

interface ContainedImageProps {
  image: ImageAsset;
  /** Widest the photo can be from `md`, in CSS pixels. */
  displayWidth: number;
}

/** Whole photo inside its parent box, for dialogs. The parent is positioned. */
export function ContainedImage({ image, displayWidth }: ContainedImageProps) {
  const maxWidth = image.width * MAX_UPSCALE;

  return (
    <Photo
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={`(min-width: 48rem) ${Math.min(maxWidth, displayWidth)}px, 100vw`}
      loading="eager"
      className="relative size-full object-contain"
      style={{ maxWidth, maxHeight: image.height * MAX_UPSCALE }}
    />
  );
}
