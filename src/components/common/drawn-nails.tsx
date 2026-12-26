import type { ReactNode } from "react";

import { NailFrame } from "@/components/common/nail-frame";
import { Reveal } from "@/components/common/reveal";
import { cn } from "@/lib/utils";

/*
 * Three designs of the catalog, drawn flat in the style of the logo. Each part
 * that moves is a group drawn around its own origin, so it turns and grows from
 * there. The resting drawing is the finished one.
 */
const VIEW_BOX = "0 0 404 588";
const INK_LINE = "stroke-foreground stroke-8 [stroke-linejoin:round]";
const LILY_PETAL_ANGLES = [0, 60, 120, 180, 240, 300];

function LilyDrawing() {
  return (
    <>
      <path
        d="M202 600C190 500 206 440 202 330"
        className="fill-none stroke-foreground stroke-16"
      />
      <path
        d="M200 520C120 520 80 470 70 420C150 420 196 460 200 520Z"
        className={cn("fill-art-leaf", INK_LINE)}
      />
      <g transform="translate(202 270)">
        <g
          data-art="bloom"
          className="transition-[rotate] duration-250 motion-safe:group-hover/nail:rotate-15"
        >
          {LILY_PETAL_ANGLES.map((angle) => (
            <g key={angle} transform={`rotate(${angle})`} className={INK_LINE}>
              <path
                d="M0 6C-66-40-62-140 0-182C62-140 66-40 0 6Z"
                className="fill-background"
              />
              <path
                d="M0-22C-22-60-18-104 0-128C18-104 22-60 0-22Z"
                className="fill-art-pink stroke-none"
              />
            </g>
          ))}
          <circle r="34" className={cn("fill-art-magenta", INK_LINE)} />
          <g className="fill-background">
            <circle cx="-10" cy="-8" r="8" />
            <circle cx="11" cy="-6" r="8" />
            <circle cy="12" r="8" />
          </g>
        </g>
      </g>
    </>
  );
}

function ButterflyWing() {
  return (
    <g
      data-art="wing"
      className={cn(
        "transition-[scale] duration-250 motion-safe:group-hover/nail:[scale:0.6_1]",
        INK_LINE,
      )}
    >
      <path
        d="M-4 4C-36-124-176-168-170-52C-166 18-70 30-4 14Z"
        className="fill-art-indigo"
      />
      <path
        d="M-4 12C-62 20-138 62-112 134C-90 182-20 126-4 44Z"
        className="fill-art-purple"
      />
      <path
        d="M-34-18C-62-84-138-104-136-50C-134-14-76-2-34-18Z"
        className="fill-art-sky stroke-art-gold"
      />
      <path
        d="M-32 48C-62 56-92 84-80 112C-68 132-38 100-32 48Z"
        className="fill-art-lilac stroke-art-gold"
      />
    </g>
  );
}

function ButterflyDrawing() {
  return (
    <g transform="translate(202 260) rotate(10)">
      <ButterflyWing />
      <g transform="scale(-1 1)">
        <ButterflyWing />
      </g>
      <path
        d="M-8-40C-14-84-40-104-58-108M8-40C14-84 40-104 58-108"
        className="fill-none stroke-foreground stroke-8 [stroke-linecap:round]"
      />
      <rect
        x="-13"
        y="-50"
        width="26"
        height="150"
        rx="13"
        className="fill-foreground"
      />
    </g>
  );
}

function TulipDrawing() {
  return (
    <g transform="translate(202 600)">
      <g
        data-art="stem"
        className="transition-[rotate] duration-250 motion-safe:group-hover/nail:rotate-6"
      >
        <path
          d="M0 0C8-120-2-200 0-280"
          className="fill-none stroke-foreground stroke-16"
        />
        <g transform="translate(0 -350) scale(1.4)" className={INK_LINE}>
          <path
            d="M-66-52C-84 40-46 84 0 84C46 84 84 40 66-52L32-8L0-78L-32-8Z"
            className="fill-art-yellow"
          />
          <path
            d="M-32-8C-34 34-18 66 0 84C18 66 34 34 32-8L0-78Z"
            className="fill-art-cream"
          />
        </g>
      </g>
      <path
        d="M-2-10C-102-40-122-130-118-200C-52-160-6-100-2-10Z"
        className={cn("fill-art-leaf", INK_LINE)}
      />
    </g>
  );
}

const NAILS: readonly { id: string; frame: string; drawing: ReactNode }[] = [
  {
    id: "butterfly",
    frame: "translate-y-[8%] -rotate-12 bg-art-lilac",
    drawing: <ButterflyDrawing />,
  },
  { id: "lily", frame: "z-10 bg-art-lime", drawing: <LilyDrawing /> },
  {
    id: "tulip",
    frame: "translate-y-[8%] rotate-12 bg-art-mint",
    drawing: <TulipDrawing />,
  },
];

/** Decorative closing illustration that peeks in from the bottom edge. */
export function DrawnNails({ className }: { className?: string }) {
  return (
    <Reveal kind="nails" className={className}>
      <div aria-hidden className="flex justify-center gap-1 sm:gap-3">
        {NAILS.map(({ id, frame, drawing }) => (
          // The wrapper enters; the frame keeps its own angle.
          <div key={id} data-drawn-nail className="group/nail w-[30%] max-w-52">
            <NailFrame
              className={cn(
                "aspect-404/588 border-4 transition-[translate] duration-250 lg:border-6",
                frame,
              )}
            >
              <svg
                viewBox={VIEW_BOX}
                focusable="false"
                className="absolute inset-0 size-full"
              >
                {drawing}
              </svg>
            </NailFrame>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
