"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * A photo of the content, over a skeleton until it arrives. Its parent has a
 * size and a position, so nothing moves.
 */
export function Photo({ alt, ...props }: ImageProps) {
  const [settled, setSettled] = useState(false);
  const settle = () => setSettled(true);

  return (
    <>
      {settled ? null : (
        <span aria-hidden className="absolute inset-0 skeleton" />
      )}
      <Image {...props} alt={alt} onLoad={settle} onError={settle} />
    </>
  );
}
