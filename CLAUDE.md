# EvanLilith Press On Nails: project guide

Commercial landing page and catalog for a press-on nail business. Static public pages, with content from the repository or from Postgres. A private API lets one administrator edit it. No cart. Requirements and component contracts live in [docs/requirements.md](docs/requirements.md); the CMS being built is in [docs/cms-design.md](docs/cms-design.md).

## Language

- Code, identifiers, comments, commits and documentation are written in **English**.
- Page copy is **Spanish by default** (`/`) with an **English** version (`/en`).
- Never hardcode visible copy or `alt`/`aria-label` text in a component. Interface copy belongs in `src/i18n/dictionaries/`; product, category and gallery copy belongs in `src/data/content.ts` and in the database. Every text must exist in both locales.

## Commands

```bash
pnpm dev             # local server
pnpm lint            # ESLint
pnpm format          # Prettier, write
pnpm format:check    # Prettier, check only
pnpm typecheck       # tsc --noEmit
pnpm test            # Vitest
pnpm test:db         # tests against a local Postgres
pnpm build           # production build
pnpm validate        # every check, same as ./pre-push.sh
pnpm db:local          # local Postgres in .local-db, until Ctrl+C
pnpm db:migrate:dev    # create a migration after editing schema.prisma
pnpm db:migrate        # apply migrations (DIRECT_URL)
pnpm db:seed           # repository content into an empty database
pnpm check:migrations  # migrations and schema.prisma agree
pnpm content:export    # backup: JSON and photos, in exports/
pnpm content:import    # that backup into an empty database
```

`pnpm validate` must pass before a change is considered done. It runs `pre-push.sh`: Prettier, ESLint, TypeScript, tests, migrations, database tests and build. The versioned hook in `.githooks/pre-push` runs the same script on every push; `pnpm install` enables it. Do not skip it with `--no-verify`. Add new checks to `pre-push.sh`, never to the hook.

Node.js 26 is pinned in `.nvmrc`, `.node-version` and `engines`. Change the three together.

pnpm is the package manager, pinned in `packageManager`. Commit `pnpm-lock.yaml` and never add another lockfile.

## Tests

- Vitest, in `*.test.ts` files next to the code they cover. Tests that need Postgres live in `tests/db/` and start their own from `node_modules`.
- Cover logic and content rules: helpers, environment validation, data integrity, placeholders in both languages. Do not test markup or styling.

## Stack constraints

- Next.js (App Router), React, strict TypeScript, Tailwind CSS 4, shadcn/ui, Lucide React, Embla Carousel.
- Prisma 7 with `@prisma/adapter-pg`, all three packages pinned to the same version. No Supabase SDK.
- TypeScript stays below 6.1 and ESLint on 9.x until `eslint-config-next` and its plugins support newer majors. Check peer dependencies before upgrading.
- Do not set `output: "export"`: server features must stay available.
- Add a dependency only when the platform, Next.js or an installed package cannot reasonably do the job.

## Architecture

```text
prisma/            schema, migrations and seed
scripts/           database and content commands
tests/db/          tests against a real Postgres
src/
  app/[locale]/    routes, root layout, metadata
  app/api/admin/   private API: thin route files
  app/api/products public pages of the catalog
  components/
    ui/            shadcn/ui primitives
    common/        shared building blocks (carousel, headings, brand marks)
    layout/        navbar, footer, locale switcher
    sections/      landing page sections
    products/      product components
    catalog/       page of all the products
  config/          site, navigation and server environment
  constants/       shared identifiers
  contracts/       requests and responses of the API, copied by the app
  data/            content and its accessors, from the repository or the database
  generated/       Prisma client, not versioned
  i18n/            locales and dictionaries
  lib/             pure helpers
  server/          server only: database, authentication, API logic, photo storage
  types/           domain contracts
```

- Dependencies point one way: `app` → `components` → `lib` / `types`. `app/` imports from `data/`, and so does the seed in `server/content/`. Only `app/`, `data/` and `server/` use `config/env.ts`; components receive everything through props.
- Only `data/` and `server/` import Prisma or the generated client. Domain types in `types/` know nothing about it.
- `data/` accessors (`getFeaturedProducts(locale)`) hide where content comes from. Do not use the records of `data/content.ts` elsewhere, except to seed.
- Do not create empty folders, unused abstractions or placeholder services.

## Content and database

- `USE_STATIC_CONTENT=true` shows the content of the repository and ignores the rest: no database, migrations or admin API. Otherwise content comes from the database in `DATABASE_URL`, or from the repository if there is none.
- A **build** that cannot reach the database uses the repository, with a warning. Missing tables and published rows with missing data still fail it. The fallback never applies to a published page, which keeps its last good version.
- Pages stay static. Database reads are cached with a tag per type (`CONTENT_TAGS`), with a new cache key in every build.
- Every schema change is a migration made with `db:migrate:dev` and committed. Never edit an applied migration, edit the schema in a dashboard, or use `db push` on a shared database.
- Every production deployment on Vercel applies the pending migrations before it builds (`vercel-build`). The published version runs on the new tables until the build ends, so each migration must work with the previous code: add first, remove in a later deployment.
- Every table has row level security on, without policies. A migration that creates a table enables it.
- Migrations are plain Postgres: no Supabase `auth` or `storage` schemas, extensions or policies.
- The database stores photo paths, never URLs. Only `server/storage/` knows Supabase.
- A change to the tables also changes `server/content/` (export format, import and seed). Bump the export version if old exports stop loading.

## Admin API

- Every endpoint is built with `adminRoute` from `server/http/admin-route.ts`. It checks the settings, the session, the size and the shape of the request, in that order. `isPublic` is only for `/config`. A test calls every route file without a session.
- A valid session is not enough: the user must be `ADMIN_USER_ID`.
- Throw `ApiError` for answers the client should see. Anything else becomes a `500` without detail, and is logged without credentials.
- Contact channels and the hero and About texts come from `getSiteSettings`. Components never read those from the environment or the dictionary directly.
- After a write, call `refreshSite` with every tag that shows the changed row.
- Uploaded files are never published as they are: `server/images/process-photo.ts` draws them again, which removes the metadata of the phone.
- `contracts/` depends on zod only and changes only in compatible ways: an installed app cannot be updated by force.
- `server/products/publish-rules.ts` is the only place that knows what a product needs to be published.

## Next.js practices

- Server Components by default. Add `"use client"` only for state, effects or browser events, on the smallest possible leaf.
- Pass server-rendered content into client components as `children` or serializable props. Never import `data/`, dictionaries or `config/env.ts` from a client component.
- Pages are statically generated through `generateStaticParams`.
- Use `next/image` with real dimensions and an accurate `sizes`. Only the hero image, and photos inside an opened dialog, load eagerly.
- Photos of the content use `components/common/photo.tsx`, which shows a skeleton until they arrive.
- Paths of pages come from `localePath(locale, page)`. A new page goes in `PAGES`, which also adds its rewrite and refresh. `dynamicParams = false` goes in pages, never in the layout, or the pages of the products stop working.
- Use `next/font` for fonts and `next/link` for internal links. Links between pages in the navigation use `components/common/page-link.tsx`, because Vercel cannot load `/` ahead. Exceptions: in-page `#section` links, and the language switcher, which is a plain link because each language is its own document.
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

Installed on each computer in `.claude/skills/`, which Git ignores: they are third-party tools, not part of the site. To get them back, run `git restore --source=f907971 --worktree .claude/skills`. Read [DESIGN.md](DESIGN.md) first: it wins over any skill default.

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
- In `src/`, only `config/env.ts` reads `process.env`. It imports `server-only` and validates each value. `next.config.ts`, `prisma.config.ts`, the seed and `scripts/` read it too, as they run outside the site.
- Never print a connection string or a key, also in errors.
- Anything rendered into the page becomes public, including contact links. Never render a secret or pass one to a client component.
- Never commit secrets or `.env*` files. The exception is `.env.example`, which lists names without real values. Set production values in Vercel.
- If a secret is ever committed, rotate it. Deleting it from the history is not enough.

## Git workflow

- Never commit directly to `main`. Start each branch from an updated `main`:

  ```bash
  git switch main && git pull --ff-only
  git switch -c feat/short-description
  ```

- Work split in dependent phases, such as the CMS, is a stack: each branch starts from the previous one, and its pull request targets that branch. Merge from the bottom up. Push the stack only when all of it is ready, because every pushed branch uses a Vercel deployment.
- Branch prefixes: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`.
- Use Conventional Commits, in English, with one logical change per commit.
- Run `pnpm validate` and review the diff before committing. Merge through a pull request.

## Business content

- Never invent prices, promotions, phone numbers, social profiles, materials, policies or business history.
- Describe only what is visible in the photos. Unconfirmed names are provisional and marked as such in `data/`.
- Omit missing contact channels instead of showing placeholders.
- Photos and logo live in `public/images/`. They are the only copies: do not overwrite them with smaller or recompressed versions.
