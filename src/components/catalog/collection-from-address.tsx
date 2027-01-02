"use client";

import { useSearchParams } from "next/navigation";
import { useEffectEvent, useLayoutEffect } from "react";

import { COLLECTION_PARAM } from "@/constants";

interface CollectionFromAddressProps {
  /** Called with the collection of the address, or nothing for all of them. */
  onOpen: (collection: string) => void;
}

/** Reads the address, which is unknown while the page is generated. */
export function CollectionFromAddress({ onOpen }: CollectionFromAddressProps) {
  const collection = useSearchParams().get(COLLECTION_PARAM) ?? "";
  const open = useEffectEvent(onOpen);

  // Before painting, so the other products are not seen first.
  useLayoutEffect(() => {
    open(collection);
  }, [collection]);

  return null;
}
