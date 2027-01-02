import { NailFrame } from "@/components/common/nail-frame";
import { Photo } from "@/components/common/photo";
import { Sparkle } from "@/components/common/sparkle";
import { cn } from "@/lib/utils";
import type { NavCollection } from "@/types";

interface CollectionNailProps {
  image: NavCollection["image"];
  className?: string;
}

/** The first photo of a collection, in the menus. Its name is beside it. */
export function CollectionNail({ image, className }: CollectionNailProps) {
  return (
    <NailFrame
      className={cn("flex shrink-0 items-center justify-center", className)}
    >
      {image ? (
        <Photo
          src={image.src}
          alt=""
          fill
          sizes="80px"
          className="scale-110 object-cover"
        />
      ) : (
        <Sparkle className="w-1/2" />
      )}
    </NailFrame>
  );
}
