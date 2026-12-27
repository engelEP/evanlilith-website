"use client";

import { NavAnchor } from "@/components/layout/nav-anchor";
import { useCurrentSection } from "@/components/layout/use-current-section";
import type { NavLink } from "@/types";

interface SectionNavProps {
  label: string;
  links: readonly NavLink[];
  className?: string;
}

/** Desktop section links, marking the section in view. */
export function SectionNav({ label, links, className }: SectionNavProps) {
  const current = useCurrentSection(links.map((link) => link.href));

  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-4 xl:gap-7">
        {links.map((link) => (
          <li key={link.href}>
            <NavAnchor
              link={link}
              isCurrentSection={link.href === current}
              className="link-underline inline-flex min-h-11 items-center rounded-md font-medium"
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
