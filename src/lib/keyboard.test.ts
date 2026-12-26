import { describe, expect, it } from "vitest";

import { arrowDirection, hasModifierKey } from "@/lib/keyboard";

const NONE = {
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
};

describe("hasModifierKey", () => {
  it("is false for a plain key or click", () => {
    expect(hasModifierKey(NONE)).toBe(false);
  });

  it.each(["altKey", "ctrlKey", "metaKey", "shiftKey"])("detects %s", (key) => {
    expect(hasModifierKey({ ...NONE, [key]: true })).toBe(true);
  });
});

describe("arrowDirection", () => {
  it("maps horizontal arrows only", () => {
    expect(arrowDirection("ArrowLeft")).toBe(-1);
    expect(arrowDirection("ArrowRight")).toBe(1);
    expect(arrowDirection("ArrowUp")).toBeUndefined();
  });
});
