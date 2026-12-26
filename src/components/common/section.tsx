import type { ReactNode } from "react";

import type { SectionId } from "@/constants";
import { PAGE_CONTAINER, SECTION_TITLE } from "@/lib/class-names";
import { sectionHeadingId } from "@/lib/sections";
import { cn } from "@/lib/utils";

interface SectionProps {
  id: SectionId;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}

/** Landing page section with a consistent container, spacing and heading. */
export function Section({
  id,
  title,
  description,
  className,
  children,
}: SectionProps) {
  const headingId = sectionHeadingId(id);

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("@container py-16 lg:py-24", className)}
    >
      <div className={PAGE_CONTAINER}>
        <div className="mb-8 max-w-2xl lg:mb-10">
          <h2 id={headingId} className={SECTION_TITLE}>
            {title}
          </h2>
          {description ? (
            <p className="mt-3 text-lg text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
