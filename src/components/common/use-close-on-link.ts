import { useRef, type MouseEvent } from "react";

import { hasModifierKey } from "@/lib/keyboard";
import { hashTarget } from "@/lib/sections";

function goToHash(hash: string) {
  // Assigning the current hash again does not scroll.
  if (window.location.hash === hash) {
    hashTarget(hash)?.scrollIntoView();
  } else {
    window.location.hash = hash;
  }
}

/**
 * Closes a dialog when one of its links is followed. In-page links wait until
 * the dialog has released the scroll lock and focus, otherwise the closing can
 * undo them.
 */
export function useCloseOnLink(close: () => void) {
  const pendingHash = useRef<string | null>(null);

  function handleClick(event: MouseEvent) {
    const { target, button } = event;
    const anchor = target instanceof Element ? target.closest("a") : null;

    if (!anchor || button !== 0 || hasModifierKey(event)) {
      return;
    }

    const href = anchor.getAttribute("href");

    if (href?.startsWith("#")) {
      event.preventDefault();
      pendingHash.current = href;
    }

    close();
  }

  /** Returns whether it took over, so the caller must not restore focus. */
  function handleCloseAutoFocus(event: Event): boolean {
    const hash = pendingHash.current;

    if (!hash) {
      return false;
    }

    pendingHash.current = null;
    // Keep focus off the trigger so it follows the visitor to the section.
    event.preventDefault();
    requestAnimationFrame(() => goToHash(hash));

    return true;
  }

  return { handleClick, handleCloseAutoFocus };
}
