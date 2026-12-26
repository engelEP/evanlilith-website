import { useEffect, useState } from "react";

import { PAGE_END_ID } from "@/constants";
import { hashTarget } from "@/lib/sections";

/**
 * Everything above a reading line, a little over the middle of the screen. A
 * section counts from the moment its top crosses it, however it got there.
 */
const ROOT_MARGIN = "100000px 0px -60% 0px";

/**
 * The `href` of the last in-page link whose section has reached the reading
 * line, or of the last link at the end of the page. It updates when something
 * crosses into view, not on every scroll event. `hrefs` must be in page order.
 */
export function useCurrentSection(hrefs: readonly string[]) {
  const [current, setCurrent] = useState<string>();
  // Compared by value, as the array is new on every render.
  const key = hrefs.join(" ");

  useEffect(() => {
    const links = key.split(" ");
    const sections = links.map(hashTarget);
    const pageEnd = document.getElementById(PAGE_END_ID);
    const reached = new Set<Element>();
    let atEnd = false;

    const update = () => {
      // The last section may be too short to ever reach the reading line.
      const index = atEnd
        ? links.length - 1
        : sections.findLastIndex(
            (section) => section !== null && reached.has(section),
          );

      setCurrent(links[index]);
    };
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            reached.add(target);
          } else {
            reached.delete(target);
          }
        }

        update();
      },
      { rootMargin: ROOT_MARGIN },
    );
    const endObserver = new IntersectionObserver((entries) => {
      atEnd = entries.at(-1)?.isIntersecting === true;
      update();
    });

    for (const section of sections) {
      if (section) {
        sectionObserver.observe(section);
      }
    }

    if (pageEnd) {
      endObserver.observe(pageEnd);
    }

    return () => {
      sectionObserver.disconnect();
      endObserver.disconnect();
    };
  }, [key]);

  return current;
}
