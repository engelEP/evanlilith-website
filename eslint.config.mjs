import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const envAccessRestriction = {
  object: "process",
  property: "env",
  message: "Read environment variables only in src/config/env.ts.",
};

/* A later `no-restricted-imports` replaces an earlier one, so they share this. */
const relativeImportRestriction = {
  regex: "^\\.(?!.*\\.css$)",
  message: "Import through the @/ alias.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    rules: {
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
          ],
          pathGroups: [{ pattern: "@/**", group: "internal" }],
          pathGroupsExcludedImportTypes: ["builtin"],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      "import/no-duplicates": "error",
      "no-restricted-properties": ["error", envAccessRestriction],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },
  {
    files: ["src/config/env.ts"],
    rules: { "no-restricted-properties": "off" },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [relativeImportRestriction] },
      ],
    },
  },
  {
    // Only `app/` reads content and the environment.
    files: [
      "src/{components,config,constants,hooks,i18n,lib,types}/**/*.{ts,tsx}",
      "src/**/use-*.{ts,tsx}",
    ],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            relativeImportRestriction,
            {
              group: ["@/data", "@/data/**"],
              message: "Content is passed down from app/.",
            },
            {
              group: ["@/config/env"],
              message: "Environment values are passed down from app/.",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([".claude/**", ".next/**", "out/**", "next-env.d.ts"]),
]);

export default eslintConfig;
