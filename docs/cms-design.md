# CMS design

Status: **approved**. Phases 1, 2, 3 and 5 are implemented and not yet connected to Supabase. Version facts were checked on 2026-12-25.

One person edits the site's content from an Android phone. The admin interface is a separate Expo app. The public site stays static, and this repository gains a private API.

## 1. Decisions

| Topic | Decision | Why |
|---|---|---|
| Database | Supabase Postgres | Managed, with authentication and file storage in the same project |
| Data access | Prisma 7, pinned, with `@prisma/adapter-pg` of the same version | Prisma 8 is out, but the latest adapter is still 7.10 |
| Migrations | Prisma Migrate, versioned in this repository | The schema can be recreated on any Postgres |
| Photos | Supabase Storage bucket, reached only through one module | Same project; replaceable by another storage |
| Supabase SDK | Not used | Auth and Storage are called over HTTP from one small module each |
| Authentication | Supabase Auth, email and password | No password handling in our code |
| Authorization | Valid session **and** user id equal to `ADMIN_USER_ID` | One editor, so no roles |
| API | Route Handlers in this app, `/api/admin/v1` | Same deployment, types and validation as the site |
| Admin app | Expo, own private repository | Its release cycle and dependencies are unrelated to the site |
| Rendering | Static pages, refreshed after each change | Visitors never wait for the database |

### Out of scope

Orders, stock, cart, customers, several editors, roles, iOS, scheduled publishing. Navigation, button and accessibility texts stay in `src/i18n/dictionaries/`.

## 2. Overview

```text
Android app (Expo)
  │ 1. email + password ───────────────► Supabase Auth
  │ 2. request + access token ─────────► /api/admin/v1  (Vercel)
  │                                        │ verify token and user id
  │                                        │ validate the body
  │                                        ├──► Prisma ──► Postgres
  │                                        └──► refresh the affected pages
  │ 3. photo, with a one-time URL ─────► Supabase Storage

Visitor ──► static page ──► photos through next/image
```

## 3. Authentication

### Sign in, in the app

- `POST {SUPABASE_URL}/auth/v1/token?grant_type=password` with the publishable key in the `apikey` header.
- Refresh with `grant_type=refresh_token`. Refresh tokens are single use: run one refresh at a time and store the new pair before continuing.
- Tokens are kept in `expo-secure-store`, never in AsyncStorage, and never logged.
- Signing out calls `/auth/v1/logout` and clears the store.

### Check, in the API

Every request passes through one function, `requireAdmin(request)`:

1. Read `Authorization: Bearer <token>`. Missing: `401`.
2. Verify the signature with `jose` against `{SUPABASE_URL}/auth/v1/.well-known/jwks.json`. Allow only the project's asymmetric algorithm, and check `iss`, `aud = "authenticated"` and `exp`. Failure: `401`.
3. Compare `sub` with `ADMIN_USER_ID`. Different: `403`.

Verification is local, so a revoked session keeps working until its access token expires. Keep that lifetime at one hour or less. If the phone is lost, change `ADMIN_USER_ID` or the password and end the sessions in Supabase.

Why the session is not enough on its own: it proves that somebody has an account in the project, not who they are. If sign-ups were ever enabled by mistake, step 3 still rejects them.

### Supabase settings

- [ ] Asymmetric JWT signing keys in use
- [ ] New sign-ups and anonymous sign-ins disabled
- [ ] The only user created by hand, with a strong password
- [ ] **Data API disabled**: it would expose the tables outside our API
- [ ] New publishable and secret keys only. The old `anon` and `service_role` keys are being retired in early 2027

## 4. Data model

Two fixed languages, so each text is a pair of columns. The database and the types then guarantee both, without translation tables.

```prisma
enum PublishStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum PanelTheme {
  LAVENDER
  PETAL
  MIST
  OUTLINE
}

model Image {
  id        String   @id @default(uuid()) @db.Uuid
  path      String   @unique
  width     Int
  height    Int
  altEs     String
  altEn     String
  createdAt DateTime @default(now())

  products   Product[]
  categories CategoryImage[]
  gallery    GalleryItem?
}

model Category {
  id            String     @id @default(uuid()) @db.Uuid
  slug          String     @unique
  nameEs        String
  nameEn        String
  descriptionEs String
  descriptionEn String
  theme         PanelTheme
  position      Int
  updatedAt     DateTime   @updatedAt

  products Product[]
  images   CategoryImage[]
}

model CategoryImage {
  categoryId String   @db.Uuid
  imageId    String   @db.Uuid
  position   Int
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  image      Image    @relation(fields: [imageId], references: [id], onDelete: Restrict)

  @@id([categoryId, imageId])
}

model Product {
  id            String        @id @default(uuid()) @db.Uuid
  slug          String        @unique
  nameEs        String
  nameEn        String        @default("")
  descriptionEs String        @default("")
  descriptionEn String        @default("")
  priceAmount   Decimal?      @db.Decimal(10, 2)
  priceCurrency String?       @db.Char(3)
  featured      Boolean       @default(true)
  status        PublishStatus @default(DRAFT)
  position      Int
  categoryId    String        @db.Uuid
  imageId       String?       @db.Uuid
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  category Category @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  image    Image?   @relation(fields: [imageId], references: [id], onDelete: Restrict)

  @@index([status, featured, position])
}

model GalleryItem {
  id       String @id @default(uuid()) @db.Uuid
  imageId  String @unique @db.Uuid
  position Int
  image    Image  @relation(fields: [imageId], references: [id], onDelete: Restrict)
}

/// One row at most. Without it, the site uses its variables and dictionaries.
model SiteSettings {
  id             Int      @id
  whatsappNumber String?
  contactEmail   String?
  instagramUrl   String?
  facebookUrl    String?
  tiktokUrl      String?
  heroTitleEs    String
  heroTitleEn    String
  heroTextEs     String
  heroTextEn     String
  aboutTextEs    String
  aboutTextEn    String
  updatedAt      DateTime @updatedAt
}
```

Rules checked by the API:

- A product can be a draft with missing texts. To publish, it needs a photo, and its name, description and alt text in both languages.
- Prices are in USD or MXN, with up to two decimals. Price and currency are set together or not at all. Without them, the site shows no price, as today.
- Products are archived, not deleted.
- At most 10 products are featured (`FEATURED_MAX`), counting drafts and not archived ones. Only they have an order, which is the one of the home page. A product that becomes featured goes last.
- The slug comes from the Spanish name when the product is created, and never changes.

Collections have no drafts, so they are always complete, with one to three photos.

`SiteSettings` has one row at most, with the contact channels, the hero title and text, and the About text. Until the first edit there is no row, and the site uses its environment variables and dictionaries. The first edit saves everything the site was showing together with the change, and from then on the contact variables no longer count.

### What changes in the site

`CATEGORY_IDS` and the `CategoryId` type disappear: categories become data. `collection-panel.tsx` picks its ground from `theme` instead of the category id. The app warns when two neighboring panels share a theme, but allows it.

The hero photo, the About photo, the logo and the drawn nails stay in the repository: they belong to the design. `src/data/data.test.ts` keeps checking those files, and the rules above get their own tests.

## 5. API

Base path `/api/admin/v1`. JSON, Node.js runtime, `Cache-Control: no-store`.

| Method and path | Purpose |
|---|---|
| `GET /config` | Supabase URL and publishable key. The only public endpoint |
| `GET /me` | Check the session when the app opens |
| `GET /products?status=&search=&cursor=&limit=` | One page, newest first |
| `GET /products/featured` | The featured ones, in order |
| `POST /products` | Create a draft |
| `GET /products/:id` | Read one |
| `PATCH /products/:id` | Edit any field, including `status` |
| `PUT /products/order` | Save the order of the featured ones: all their ids |
| `GET /categories`, `POST /categories` | List and create collections |
| `PATCH /categories/:id`, `DELETE /categories/:id` | Edit, or delete one without products |
| `PUT /categories/order` | Save the order |
| `GET /gallery`, `PUT /gallery` | Read and replace the ordered list |
| `GET /images?cursor=&limit=` | One page of the photos, newest first, to choose from |
| `GET /settings`, `PATCH /settings` | Contact channels, and the hero and About texts |
| `POST /uploads` | One-time URL to upload a photo |
| `POST /images` | Turn an upload into a photo of the site |
| `PATCH /images/:id` | Edit its alt text |

- Bodies are validated with `zod`. Unknown fields are rejected.
- **The server does the work, and the app only shows it.** Lists that can grow come in pages of 30 (60 at most), with a `nextCursor`. Searching, filtering, counting the products of a collection and making thumbnails happen here too.
- The search looks for every word in both names, without accents or capitals. It is plain SQL: a thousand products need no index or extension.
- The app chooses the `id` of a new product or collection. The same `POST` sent again updates that row, so repeating it after a lost answer never makes two.
- Errors share one shape. `code` is stable and the app translates it:

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "…", "fields": { "nameEn": "REQUIRED" } } }
```

| Status | When |
|---|---|
| `400` | Invalid body, query or JSON |
| `401` / `403` | No valid session / not the administrator |
| `404` | Not found |
| `409` | Publishing something incomplete, an order that does not list every item, or one featured product too many |
| `413` / `415` | Body over 64 KB / not JSON |
| `503` | The CMS is not configured, or the signing keys or the photo storage cannot be reached |
| `500` | Unexpected. Logged without tokens or bodies, and the client gets no detail |

The API works only with `DATABASE_URL` and its own variables set. Otherwise every endpoint answers `503` with the code `CMS_DISABLED`: editing would have no visible effect.

A write refreshes every tag that shows the changed row. Products show the name of their collection and their photo, so a change to a collection also refreshes `products`, and a change to a photo refreshes all of them.

The rules for publishing live in one module, used by the API to answer which fields are missing and by the site to refuse a broken row.

There is no CORS: a native app does not need it, and leaving it out stops other websites from calling the API from a browser.

## 6. Photos

1. The app takes or picks a photo, crops it to 4:5, resizes it to 1600 px on the long side and converts it to JPEG. Re-encoding must also remove the location metadata.
2. `POST /uploads` returns a one-time URL for a random path under `uploads/`. Only JPEG and WebP are accepted.
3. The app uploads straight to Storage with `PUT`. The file does not pass through Vercel, whose functions accept 4.5 MB by default.
4. `POST /images` with that path and the alt text in both languages. The API reads the file, up to 5 MB, checks its real type and **draws it again** as an upright JPEG of at most 1600 px. The result goes to a new path under `photos/`, and the upload is deleted.

Drawing it again means that what is published is always a real picture and never carries metadata, whatever the app did. An upload that is never registered stays in `uploads/`: that folder can be emptied at any time.

- Bucket `site-images`: public to read, limited to 5 MB and image types. Only the API can authorize a write.
- A replaced photo gets a new path, so no cache can serve the old one.
- A draft's photo can be opened by whoever has its random URL. Acceptable for this content.
- `next.config.ts` allows the bucket in `images.remotePatterns`. The Content Security Policy does not change, because `next/image` serves photos from our own domain.

## 7. Publishing

The accessors in `src/data/` keep their role: components do not learn where content comes from. They become `async`, read through Prisma and return the types that exist today, so only `src/app/` has to await them.

- `USE_STATIC_CONTENT=true` shows the content of the repository and ignores the database, its migrations and the API. Otherwise content comes from the database in `DATABASE_URL`, or from the repository if there is none.
- A build that cannot reach the database uses the content of the repository, warns, and looks for the database every minute until it answers. It never replaces a published page: the last good version is newer than the repository. Wrong data and missing migrations still fail.
- The content of the repository lets the project build without a database, on a new computer or while Supabase is unavailable, and it is also what the seed loads.
- Reads are cached with a tag per content type: `products`, `categories`, `gallery`, `settings`. The cache key includes a value that is new in every build, because Next.js keeps these entries across builds and deployments.
- After a successful write, the API calls `revalidateTag(tag, "max")` and then requests `/` and `/en` of the same deployment, so that the refresh is already done when the next visitor arrives.
- If the database is unreachable, visitors keep getting the last good page. Editing fails until it returns, and a new deployment uses the content of the repository.

## 8. Structure

```text
prisma/
  schema.prisma
  migrations/
  seed.ts                    current content of src/data
scripts/
  content-export.ts          JSON and photos
  content-import.ts
src/
  app/api/admin/v1/          thin handlers: authenticate, validate, call, respond
  server/                    server-only
    content/                 seed, export and import
    auth/require-admin.ts
    db/client.ts
    products/ categories/ gallery/ images/
    storage/supabase-storage.ts
  contracts/admin-v1.ts      zod schemas and types, depends only on zod
  data/                      public reads, same functions as today
```

- ESLint: only `src/server/` and `src/data/` may import Prisma, and `src/components/` may import neither.
- The Expo app copies `contracts/admin-v1.ts` with a script that fails if the copy is out of date. A shared package is not worth it for one file.
- `/api/admin/v1` only receives compatible changes. An installed app cannot be updated by force, so a breaking change goes to `v2`.

Dependencies of phase 1: `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `zod`, and for development `tsx` and `embedded-postgres`, a real Postgres for tests that needs no Docker. The API adds `jose` and `sharp`, which Next.js already uses for its images.

## 9. Environments and secrets

Two Supabase projects, `dev` and `prod`. Vercel previews use `dev`, so a pull request can never change real content.

| Variable | Used by | Secret |
|---|---|---|
| `USE_STATIC_CONTENT` | Site: `true` shows the content of the repository | No |
| `DATABASE_URL` | Site and API: transaction pooler, port 6543 | Yes |
| `DIRECT_URL` | Migrations and content commands: session pooler, port 5432 | Yes |
| `DATABASE_CA_CERT` | Every remote connection: Supabase signs its certificates with its own authority | No |
| `SUPABASE_URL` | Export and import; later the API, for sign-in keys and uploads | No |
| `SUPABASE_SECRET_KEY` | Export and import; the API, for uploads | **Yes** |
| `ADMIN_USER_ID` | API | No, but server only |
| `SUPABASE_PUBLISHABLE_KEY` | API, served by `GET /config` | No, it is made to be public |
| `STORAGE_PUBLIC_URL` | Site: base address of the photos. Without it, `/images` | No |

- This repository is **public**. Secrets live in Vercel and `.env.local`, the variables of the site are validated in `src/config/env.ts`, and those only commands use in `scripts/`.
- The app contains only the API address, and gets the Supabase URL and publishable key from `GET /config`. Changing project does not require a new APK, and there is no secret to extract.
- Production migrations run in every production deployment on Vercel, before the build (`vercel-build`). If one fails, or the database does not answer, the deployment stops and the previous one stays online. Export the content before merging a delicate one. `pnpm db:migrate --yes` does the same by hand. The command verifies the server's certificate, and `db:migrate:dev` refuses remote databases, because Prisma may offer to reset them. Each one must work with the code already deployed.

### Moving to another database

Supabase may pause or close a project, so losing it must cost an afternoon, not the content.

| Piece | How it is recovered |
|---|---|
| Schema | `prisma migrate deploy` on an empty Postgres, from any provider |
| Content | `pnpm content:import` from the last export. The seed loads rows only, never photos |
| Photos | The same command uploads them to the new bucket, under the same paths |
| User | Created by hand in the new project; `ADMIN_USER_ID` is updated |
| Site and API | New variables in Vercel and a new deployment |
| App | Nothing: it asks the API where to sign in |

Rules that keep this true:

- Every schema change is a migration created with `prisma migrate dev` and committed. The schema is never edited in the Supabase dashboard, and `db push` is not used on shared databases.
- Row level security is on in every table, without policies: only the owner, which is the user of the site, can use them.
- Migrations contain plain Postgres only: no references to Supabase's `auth` or `storage` schemas, extensions or policies.
- An applied migration is never edited. A mistake is fixed with a new one.
- The database stores photo paths, never full URLs. The address of the bucket comes from the environment.
- `auth/` and `storage/` are the only modules that know Supabase. Another Postgres provider can host the data while Supabase keeps the login and the photos, or each can be replaced on its own.
- `pnpm check:migrations` applies all migrations to an empty Postgres and fails if the result differs from `schema.prisma`.

### Backups

Migrations rebuild the tables, not their rows. `pnpm content:export` writes the content as JSON plus the photo files, in a format that does not depend on Supabase. It runs weekly and before every production migration, and the result is stored outside Supabase and outside this public repository.

Moving to an empty project from an export is rehearsed once before going live. The free plan can pause inactive projects; section 7 describes what visitors see meanwhile.

## 10. Android app

| Screen | Contents |
|---|---|
| Sign in | Email and password |
| Products | Photo, name and status; drag to reorder |
| Edit product | Photo, name and description in both languages, price, collection, publish switch |
| Collections, gallery | Second version |

- Interface in Spanish. Drafts of the form are kept on the phone, so losing the connection does not lose the text.
- Publishing shows what is missing before calling the API, and a link to the site afterwards.
- Installed with an APK built by EAS (internal distribution), without the Play Store. The signing key is backed up: losing it means reinstalling the app.

## 11. Phases

Each phase is a pull request that leaves the site working.

| # | Delivers | Done when |
|---|---|---|
| 1 | Database, migrations, seed, export and import, and `src/data` reading from it | The site looks identical in both languages and stays static, also after moving the content to a second empty database |
| 2 | `requireAdmin`, products API and page refresh | A change made with `curl` appears on the site; the tests below pass |
| 3 | Photo upload | A phone photo is published at good quality, without location data |
| 4 | Expo app: sign in and products | The editor publishes a product alone, from the phone |
| 5 | Collections, gallery, contact and main texts | No content change needs a deployment |

Security tests required in phase 2: no token, expired token, wrong signature, wrong issuer, wrong audience, `alg: none`, another valid user of the same project, and unknown fields in the body. A test also lists every handler under `/api/admin` and fails if one answers without a session, except `/config`.

`CLAUDE.md` and `docs/requirements.md` say today that there is no database or API. Phase 1 updates them.

## 12. Open questions

1. Supabase region: the one closest to the Vercel functions, which should be checked first.
2. Currency for prices: decided, USD and MXN.
3. Who creates the Supabase account, so that the business owns it.
