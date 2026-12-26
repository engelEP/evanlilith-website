# EvanLilith Press On Nails: project guide

Commercial landing page for a press-on nail business. Frontend only: no database, no API, no authentication, no cart. Requirements and component contracts live in [docs/requirements.md](docs/requirements.md).

## Language

- Code, identifiers, comments, commits and documentation are written in **English**.
- Page copy is **Spanish by default** (`/`) with an **English** version (`/en`).
- Never hardcode visible copy or `alt`/`aria-label` text in a component. Interface copy belongs in `src/i18n/dictionaries/`; product, category and gallery copy belongs in `src/data/`. Every text must exist in both locales.

## Commands

```bash
pnpm dev             # local server
pnpm lint            # ESLint
pnpm format          # Prettier, write
pnpm format:check    # Prettier, check only
pnpm typecheck       # tsc --noEmit
pnpm test            # Vitest
pnpm build           # production build
pnpm validate        # every check below, same as ./pre-push.sh
```

`pnpm validate` must pass before a change is considered done. It runs `pre-push.sh`: Prettier, ESLint, TypeScript, tests and build. The versioned hook in `.githooks/pre-push` runs the same script on every push; `pnpm install` enables it. Do not skip it with `--no-verify`. Add new checks to `pre-push.sh`, never to the hook.

Node.js 26 is pinned in `.nvmrc`, `.node-version` and `engines`. Change the three together.

pnpm is the package manager, pinned in `packageManager`. Commit `pnpm-lock.yaml` and never add another lockfile.

## Tests

- Vitest, in `*.test.ts` files next to the code they cover.
- Cover logic and content rules: helpers, environment validation, data integrity, placeholders in both languages. Do not test markup or styling.

## Stack constraints

- Next.js (App Router), React, strict TypeScript, Tailwind CSS 4, shadcn/ui, Lucide React, Embla Carousel.
- TypeScript stays below 6.1 and ESLint on 9.x until `eslint-config-next` and its plugins support newer majors. Check peer dependencies before upgrading.
- Do not set `output: "export"`: server features must stay available.
- Add a dependency only when the platform, Next.js or an installed package cannot reasonably do the job.

## Architecture

```text
src/
  app/[locale]/    routes, root layout, metadata
  components/
    ui/            shadcn/ui primitives
    common/        shared building blocks (carousel, headings, brand marks)
    layout/        navbar, footer, locale switcher
    sections/      landing page sections
    products/      product components
  config/          site, navigation and server environment
  constants/       shared identifiers
  data/            static content and its accessors
  i18n/            locales and dictionaries
  lib/             pure helpers
  types/           domain contracts
```

- Dependencies point one way: `app` → `components` → `lib` / `types`. Only files in `app/` import from `data/` or read the environment; components receive everything through props.
- `data/` accessors (`getFeaturedProducts(locale)`) are the seam for a future API. Do not expose the raw arrays.
- Do not create empty folders, unused abstractions or placeholder services.

## Next.js practices

- Server Components by default. Add `"use client"` only for state, effects or browser events, on the smallest possible leaf.
- Pass server-rendered content into client components as `children` or serializable props. Never import `data/`, dictionaries or `config/env.ts` from a client component.
- Pages are statically generated through `generateStaticParams`.
- Use `next/image` with real dimensions and an accurate `sizes`. Only the hero image, and photos inside an opened dialog, load eagerly.
- Use `next/font` for fonts and `next/link` for internal links. Exceptions: in-page `#section` links, and the language switcher, which is a plain link because each language is its own document.
- Define metadata with the Metadata API, including canonical and `hreflang` alternates.

## TypeScript

- `strict` stays on. No `any`, no `@ts-ignore`, no non-null assertions, and no casts used to silence the compiler. `as const` and `satisfies` are welcome.
- **No magic strings or numbers** for shared values: section ids, routes, locales, category ids, environment names and limits come from `constants/` or `config/`. Derive union types from those constants. One-off visual copy and Tailwind classes do not need constants.
- Prefer inference for locals; type props and exported functions explicitly.
- Import through the `@/` alias, and use `import type` for types.

## Components

- One responsibility each. Look for an existing component before writing a new one, and extract one when the same markup appears twice.
- All carousels use `components/common/content-carousel.tsx`. Do not write a second carousel implementation.
- Named exports, kebab-case file names, PascalCase component names. Pages and layouts use default exports, as Next.js requires.

## Design skills

Installed per project in `.claude/skills/`. Read [DESIGN.md](DESIGN.md) first: it wins over any skill default.

| Skill | Use it for |
|---|---|
| `design-taste-frontend` ([Taste](https://github.com/Leonxlnx/taste-skill)) | Direction, composition, new sections |
| `impeccable` ([Impeccable](https://github.com/pbakaus/impeccable)) | `audit`, `critique` and `polish` after UI changes |
| `animate`, `choreograph`, `review-animations` and others ([Emil Kowalski](https://github.com/emilkowalski/skills)) | Motion, gestures, micro-interactions. `ask-emil` picks the right one |

- Taste is the compact 2.6.0 package, and `skills-lock.json` pins the Emil Kowalski skills.
- Impeccable is installed without its automatic hooks. On first use its launcher downloads a checksum-verified engine to `~/.impeccable/`. Telemetry is off in `.impeccable/config.json`.
- Skill files are third-party: do not edit them, and review the diff when updating.
- No skill may add dependencies, replace the stack or invent business content.

## Styling

- Use the design tokens in `src/app/globals.css` (`bg-primary`, `text-muted-foreground`). No raw hex values in components.
- Text on lavender is always ink. White on lavender fails contrast at 1.6:1.
- Design mobile first and check 360, 768, 1024 and 1440 px.

## Accessibility and performance

- Target WCAG 2.2 AA: semantic HTML, one `h1`, visible focus, keyboard support, touch targets of at least 44 px for primary controls.
- Respect `prefers-reduced-motion` in CSS and in carousel configuration.
- Avoid layout shift: every image has dimensions or a fixed aspect ratio.

## Environment variables and secrets

- Variables are **server only**. Never use the `NEXT_PUBLIC_` prefix.
- `src/config/env.ts` is the only file that reads `process.env`. It imports `server-only` and validates each value.
- Anything rendered into the page becomes public, including contact links. Never render a secret or pass one to a client component.
- Never commit secrets or `.env*` files. The exception is `.env.example`, which lists names without real values. Set production values in Vercel.
- If a secret is ever committed, rotate it. Deleting it from the history is not enough.

## Git workflow

- Never commit directly to `main`. Start each branch from an updated `main`:

  ```bash
  git switch main && git pull --ff-only
  git switch -c feat/short-description
  ```

- Branch prefixes: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`.
- Use Conventional Commits, in English, with one logical change per commit.
- Run `pnpm validate` and review the diff before committing. Merge through a pull request.

## Business content

- Never invent prices, promotions, phone numbers, social profiles, materials, policies or business history.
- Describe only what is visible in the photos. Unconfirmed names are provisional and marked as such in `data/`.
- Omit missing contact channels instead of showing placeholders.
- Photos and logo live in `public/images/`. They are the only copies: do not overwrite them with smaller or recompressed versions.
