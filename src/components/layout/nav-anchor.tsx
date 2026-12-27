import Link from "next/link";
import type { ReactNode } from "react";

import type { NavLink } from "@/types";

interface NavAnchorProps {
  link: NavLink;
  /** Whether its section is the one in view. */
  isCurrentSection?: boolean;
  className?: string;
  /** After the label. */
  children?: ReactNode;
}

/** A link of the navigation: to a section of this page, or to another page. */
export function NavAnchor({
  link: { href, label, isCurrentPage },
  isCurrentSection,
  className,
  children,
}: NavAnchorProps) {
  // `next/link` takes over the scroll of in-page links.
  const Anchor = href.startsWith("#") ? "a" : Link;

  return (
    <Anchor
      href={href}
      aria-current={
        isCurrentPage ? "page" : isCurrentSection ? "location" : undefined
      }
      className={className}
    >
      {label}
      {children}
    </Anchor>
  );
}
