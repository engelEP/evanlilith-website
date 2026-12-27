import { NailFrame } from "@/components/common/nail-frame";
import { Photo } from "@/components/common/photo";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";

interface Pose {
  frame: string;
  /** Widest the frame gets, in CSS pixels, for `next/image`. */
  maxWidth: number;
  /** Crop of the photo inside the frame. */
  photo?: string;
}

/* Poses by number of photos, left to right: like a hand of cards. */
const OUTER = "w-[37cqw] max-w-52 translate-y-[9%]";
const PAIR = "w-[44cqw] max-w-56";

/*
 * Each pose has a resting state, a slightly wider one while the panel is
 * hovered, and `--stack-x`, where it starts before the fan opens on scroll.
 */

const POSES: readonly (readonly Pose[])[] = [
  // A photo on its own is larger and tilted, like a nail set down by hand.
  [
    {
      frame:
        "w-[56cqw] max-w-64 rotate-12 motion-safe:group-hover/panel:rotate-16",
      maxWidth: 256,
      // Its wings are wider than a nail, so the frame keeps the whole photo.
      photo: "scale-100 object-[75%_50%]",
    },
  ],
  [
    {
      frame: cn(
        PAIR,
        "translate-x-[6%] -rotate-9 [--stack-x:45%] motion-safe:group-hover/panel:translate-x-[2%] motion-safe:group-hover/panel:-rotate-12",
      ),
      maxWidth: 224,
    },
    {
      frame: cn(
        PAIR,
        "z-10 -translate-x-[6%] translate-y-[6%] rotate-9 [--stack-x:-45%] motion-safe:group-hover/panel:-translate-x-[2%] motion-safe:group-hover/panel:rotate-12",
      ),
      maxWidth: 224,
    },
  ],
  [
    {
      frame: cn(
        OUTER,
        "translate-x-[22%] -rotate-16 [--stack-x:85%] motion-safe:group-hover/panel:translate-x-[16%] motion-safe:group-hover/panel:-rotate-20",
      ),
      maxWidth: 208,
    },
    { frame: "z-10 w-[42cqw] max-w-60 -translate-y-[2%]", maxWidth: 240 },
    {
      frame: cn(
        OUTER,
        "-translate-x-[22%] rotate-16 [--stack-x:-85%] motion-safe:group-hover/panel:-translate-x-[16%] motion-safe:group-hover/panel:rotate-20",
      ),
      maxWidth: 208,
    },
  ],
];

/** Up to three nail-shaped photos, overlapping. */
export function NailFan({ images }: { images: readonly ImageAsset[] }) {
  const shown = images.slice(0, POSES.length);
  const poses = POSES[shown.length - 1] ?? [];

  return (
    <div className="@container w-full">
      <div className="flex items-center justify-center">
        {shown.map((image, index) => (
          <NailFrame
            key={image.src}
            data-fan-nail
            className={cn(
              "aspect-7/10 shrink-0 border-3 transition-[translate,rotate] duration-250 lg:border-4",
              poses[index]?.frame,
            )}
          >
            <Photo
              src={image.src}
              alt={image.alt}
              fill
              sizes={`(min-width: 48rem) ${poses[index]?.maxWidth}px, 40vw`}
              className={cn("scale-110 object-cover", poses[index]?.photo)}
            />
          </NailFrame>
        ))}
      </div>
    </div>
  );
}
