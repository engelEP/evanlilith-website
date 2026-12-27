import { describe, expect, it } from "vitest";

import { SECTION_IDS } from "@/constants";
import { PAGES } from "@/i18n/config";
import {
  hashHref,
  hashId,
  sectionHeadingId,
  sectionHref,
} from "@/lib/sections";

describe("sections", () => {
  it("builds in-page links and heading ids", () => {
    expect(sectionHref(SECTION_IDS.about, "en", PAGES.home)).toBe("#about");
    expect(sectionHref(SECTION_IDS.about, "es", PAGES.catalog)).toBe("/#about");
    expect(sectionHref(SECTION_IDS.about, "en", PAGES.catalog)).toBe(
      "/en#about",
    );
    expect(hashHref("main-content")).toBe("#main-content");
    expect(sectionHeadingId(SECTION_IDS.about)).toBe("about-heading");
  });

  it("reads the id of in-page links only", () => {
    expect(hashId("#gallery")).toBe("gallery");
    expect(hashId("#")).toBeUndefined();
    expect(hashId("")).toBeUndefined();
    expect(hashId("/en#gallery")).toBeUndefined();
  });
});
