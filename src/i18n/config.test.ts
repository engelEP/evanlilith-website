import { describe, expect, it } from "vitest";

import { isLocale, languageAlternates, localePath } from "@/i18n/config";

describe("localePath", () => {
  it("serves the default locale at the root", () => {
    expect(localePath("es")).toBe("/");
    expect(localePath("en")).toBe("/en");
  });
});

describe("isLocale", () => {
  it("accepts supported locales only", () => {
    expect(isLocale("es")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale("")).toBe(false);
  });
});

describe("languageAlternates", () => {
  it("lists every locale and x-default", () => {
    expect(languageAlternates()).toEqual({
      es: "/",
      en: "/en",
      "x-default": "/",
    });
  });

  it("maps each path", () => {
    expect(languageAlternates((path) => `https://example.com${path}`)).toEqual({
      es: "https://example.com/",
      en: "https://example.com/en",
      "x-default": "https://example.com/",
    });
  });
});
