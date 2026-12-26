import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const envAccessRestriction = {
  object: "process",
  property: "env",
  message: "Read environment variables only in src/config/env.ts.",
};

const databaseImportRestriction = {
  group: ["@prisma/*", "@/generated/**"],
  message: "Only src/server and src/data use the database.",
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
    // Each of these runs outside the code of the site, or is where it reads it.
    files: [
      "src/config/env.ts",
      "next.config.ts",
      "prisma.config.ts",
      "prisma/seed.ts",
      "scripts/**/*.ts",
    ],
    rules: { "no-restricted-properties": "off" },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [relativeImportRestriction, databaseImportRestriction] },
      ],
    },
  },
  {
    files: ["src/{data,server}/**/*.ts"],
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
            databaseImportRestriction,
            {
              group: ["@/server", "@/server/**"],
              message: "Server code is used from app/ and data/.",
            },
            {
              group: ["@/contracts", "@/contracts/**"],
              message: "The contracts belong to the admin API.",
            },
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
  {
    // The Android app keeps a copy, so nothing of the project may get in.
    files: ["src/contracts/**/*.ts"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { regex: "^(?!zod$)", message: "Contracts depend on zod only." },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    ".claude/**",
    ".next/**",
    ".local-db/**",
    "exports/**",
    "out/**",
    "next-env.d.ts",
    "src/generated/**",
  ]),
]);

export default eslintConfig;
