import {
  FlowerIcon,
  HeartIcon,
  ImageIcon,
  type LucideIcon,
  MessageCircleIcon,
  StarIcon,
} from "lucide-react";

import { NailFrame } from "@/components/common/nail-frame";
import { SECTION_IDS } from "@/constants";
import { cn } from "@/lib/utils";
import type { NavSection } from "@/types";

/** The polish of each section and the sticker on it. */
const NAILS: Record<NavSection["id"], { polish: string; Sticker: LucideIcon }> =
  {
    [SECTION_IDS.products]: { polish: "bg-brand", Sticker: StarIcon },
    [SECTION_IDS.collections]: { polish: "bg-accent", Sticker: FlowerIcon },
    [SECTION_IDS.gallery]: { polish: "bg-art-cream", Sticker: ImageIcon },
    [SECTION_IDS.about]: { polish: "bg-art-sky", Sticker: HeartIcon },
    [SECTION_IDS.contact]: {
      polish: "bg-art-mint",
      Sticker: MessageCircleIcon,
    },
  };

interface SectionNailProps {
  id: NavSection["id"];
  className?: string;
  stickerClassName?: string;
}

/** A painted nail that stands for a section in the menus. Decorative. */
export function SectionNail({
  id,
  className,
  stickerClassName,
}: SectionNailProps) {
  const { polish, Sticker } = NAILS[id];

  return (
    <NailFrame
      className={cn(
        "flex shrink-0 items-center justify-center text-foreground",
        polish,
        className,
      )}
    >
      <Sticker aria-hidden className={cn("size-1/2", stickerClassName)} />
      {/* The shine of the polish. */}
      <span
        aria-hidden
        className="absolute top-[14%] left-[20%] h-[26%] w-[11%] rotate-12 rounded-full bg-background"
      />
    </NailFrame>
  );
}
