import { Photo } from "@/components/common/photo";
import { SLIDE_MEDIA_ATTRIBUTE } from "@/constants";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";

/** Width of a card in the four-up carousel, for `next/image`. */
const CARD_SIZES =
  "(min-width: 80rem) 280px, (min-width: 64rem) 23vw, (min-width: 40rem) 42vw, 75vw";

interface CardImageProps {
  image: ImageAsset;
  imageClassName?: string;
}

/** Fixed 4:5 photo frame of a product card. */
export function CardImage({ image, imageClassName }: CardImageProps) {
  return (
    <div
      {...{ [SLIDE_MEDIA_ATTRIBUTE]: true }}
      className="relative aspect-4/5 overflow-hidden rounded-card bg-muted"
    >
      <Photo
        src={image.src}
        alt={image.alt}
        fill
        sizes={CARD_SIZES}
        className={cn("object-cover", imageClassName)}
      />
    </div>
  );
}
