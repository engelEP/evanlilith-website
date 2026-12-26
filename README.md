# EvanLilith Press On Nails

Landing page for a press-on nail business, in Spanish (`/`) and English (`/en`). Built with Next.js, React, TypeScript, Tailwind CSS and shadcn/ui. Pages are static. Content comes from typed files in the repository or from a Postgres database.

- Project practices: [CLAUDE.md](CLAUDE.md)
- Requirements and contracts: [docs/requirements.md](docs/requirements.md)
- Visual direction and motion: [DESIGN.md](DESIGN.md)
- CMS design, in progress: [docs/cms-design.md](docs/cms-design.md)

## Run locally

Requires Node.js 26, pinned in `.nvmrc` and `.node-version`, and [pnpm](https://pnpm.io/installation) 10.

```bash
nvm install
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000. Every variable is optional: without them the content of the repository is shown. `pnpm install` also generates the Prisma client.

## Scripts

| Script                              | Purpose                             |
| ----------------------------------- | ----------------------------------- |
| `pnpm dev`                          | Development server                  |
| `pnpm build` / `pnpm start`         | Production build and server         |
| `pnpm lint`                         | ESLint, no warnings allowed         |
| `pnpm format` / `pnpm format:check` | Prettier                            |
| `pnpm typecheck`                    | TypeScript                          |
| `pnpm test`                         | Vitest                              |
| `pnpm test:db`                      | Tests against a local Postgres      |
| `pnpm check:migrations`             | Migrations match the schema         |
| `pnpm db:local`                     | Local Postgres until Ctrl+C         |
| `pnpm db:migrate`                   | Apply migrations                    |
| `pnpm db:migrate:dev`               | Create a migration                  |
| `pnpm db:seed`                      | Load the repository content         |
| `pnpm content:export`               | Back up content and photos          |
| `pnpm content:import <folder>`      | Restore into an empty database      |
| `pnpm validate`                     | All checks, same as `./pre-push.sh` |

## Checks before pushing

`pnpm install` enables a Git hook that runs `pre-push.sh` on every push: Prettier, ESLint, TypeScript, tests, migrations, database tests and build. No database is needed: the tests start their own from `node_modules`. A failure stops the push. To run the same checks by hand:

```bash
./pre-push.sh
```

If Node.js 26 fails with `libatomic.so.1: cannot open shared object file` on Debian, Ubuntu or WSL, run `sudo apt install libatomic1`.

## Update content

With `DATABASE_URL` set and without `USE_STATIC_CONTENT=true`, products, collections, gallery, contact and main texts are edited through the admin API, and the contact variables count only until the first edit of the settings. The hero photo, the About photo and the logo always come from the repository.

Otherwise, edit these files:

| What                | Where                                      |
| ------------------- | ------------------------------------------ |
| Products, prices    | `src/data/content.ts`                      |
| Collections         | `src/data/content.ts`                      |
| Gallery             | `src/data/content.ts`                      |
| Photos and alt text | `public/images/` and `src/data/content.ts` |
| Interface copy      | `src/i18n/dictionaries/es.ts` and `en.ts`  |
| Contact channels    | Environment variables                      |
| Colors, radii       | `src/app/globals.css`                      |

Product photos are currently crops of one group photo, about 264 px wide. Replace them with one photo per design, 4:5 and at least 1000 px wide, and update `width` and `height` in `content.ts`.

To show a price, add `price: { amount: 10, currency: "USD" }` to the product.

## Database

### Try it locally

```bash
pnpm db:local        # in one terminal; prints DATABASE_URL and DIRECT_URL for .env.local
pnpm db:migrate
pnpm db:seed
pnpm build
```

Commands print the database they are about to use, and need `--yes` when it is not on this computer.

### Set up Supabase

First, export the current content. The seed writes rows only, so the photos travel in the export. With the local database of the previous section (skip the seed if you already ran it):

```bash
pnpm content:export exports/first
```

Then use two projects, `dev` (also for Vercel previews) and `prod`. For each one:

1. Create the project, in the region closest to the Vercel functions.
2. Turn the **Data API** off: nothing uses it, and it would expose the tables.
3. In **Storage**, create the public bucket `site-images`, limited to 5 MB and image types.
4. Replace these values in `.env.local`:

   | Variable                              | Value                                                                                                                                        |
   | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
   | `DIRECT_URL`                          | **Connect** > session pooler (port 5432). Write your password in place of `[YOUR-PASSWORD]`, with special characters percent-encoded         |
   | `DATABASE_CA_CERT`                    | The whole text of the certificate from the database SSL settings, in double quotes. Supabase signs with its own authority, so it is required |
   | `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Project URL and a secret key (`sb_secret_…`) from the API key settings                                                                       |

5. Create the tables and load the content. Skip it to start empty: the next step creates the tables.

   ```bash
   pnpm db:migrate --yes
   pnpm content:import exports/first --yes
   ```

6. In Vercel, set these variables for **Production** with the values of `prod`, and for **Preview** with those of `dev`. Then redeploy: production applies the pending migrations before building (`vercel-build`).

   | Variable             | Value                                                                    |
   | -------------------- | ------------------------------------------------------------------------ |
   | `DATABASE_URL`       | **Connect** > transaction pooler (port 6543), with the password as above |
   | `DIRECT_URL`         | Session pooler (port 5432). Production only, for the migrations          |
   | `DATABASE_CA_CERT`   | The same certificate                                                     |
   | `STORAGE_PUBLIC_URL` | `https://<ref>.supabase.co/storage/v1/object/public/site-images`         |

#### If the database does not answer

- **Published pages** stay as they are: visitors do not use the database.
- **A new production deployment** stops at the migrations, and Vercel keeps the previous one online.
- **A preview or local build** applies no migrations. It uses the content of the repository, with a warning in the build log. The site looks for the database about once a minute, when it has visitors, and changes to its content by itself. Until then it can show older texts and prices, or designs that were retired.
- To deploy while it is down, set `USE_STATIC_CONTENT=true` and redeploy: the site uses the content of the repository, and the admin API is off. Nothing in the database changes. Remove it and redeploy to go back.

This covers a database that is down, paused or refuses the connection. Missing migrations and incomplete rows still fail the build.

### Turn on the admin API

The API at `/api/admin/v1` is off until these variables are set, together with `DATABASE_URL`. In each Supabase project:

1. In **Authentication**, disable new sign-ups and anonymous sign-ins, and make sure the JWT signing keys are asymmetric (ES256 or RS256).
2. Create the user by hand, with a strong password, and copy its id.
3. In Vercel, set `ADMIN_USER_ID` to that id, `SUPABASE_URL` to the project URL, `SUPABASE_PUBLISHABLE_KEY` to the publishable key (`sb_publishable_…`) and `SUPABASE_SECRET_KEY` to a secret key (`sb_secret_…`, marked as sensitive), and redeploy. `STORAGE_PUBLIC_URL` must be set too.

To check it, sign in without leaving the password in the shell history:

```bash
SITE=https://evanlilith-website.vercel.app
curl -s $SITE/api/admin/v1/config          # the project URL and publishable key
curl -s $SITE/api/admin/v1/me              # UNAUTHENTICATED

read -r  -p "Project URL: " PROJECT; read -r -p "Publishable key: " KEY
read -r  -p "Email: " EMAIL; read -rs -p "Password: " PASSWORD; echo
TOKEN=$(printf '{"email":"%s","password":"%s"}' "$EMAIL" "$PASSWORD" |
  curl -s "$PROJECT/auth/v1/token?grant_type=password" -H "apikey: $KEY" \
    -H "Content-Type: application/json" -d @- | sed -E 's/.*"access_token":"([^"]+)".*/\1/')
unset PASSWORD
curl -s $SITE/api/admin/v1/me -H "Authorization: Bearer $TOKEN"   # your user id
```

### Back up

`pnpm content:export` writes `exports/<date>/` with `content.json` and the photos, from the database in `DIRECT_URL` and the bucket (or `public/images` without `SUPABASE_*`). Run it weekly and before every production migration, and keep the result outside this public repository.

### Move to another database

1. Create an empty Postgres at any provider and set `DIRECT_URL`. Set or clear `DATABASE_CA_CERT`. Set `SUPABASE_*` to the new bucket, or leave them unset to write the photos to `public/images`, and commit them.
2. `pnpm db:migrate --yes`
3. `pnpm content:import exports/<date> --yes`
4. Update `DATABASE_URL`, `DATABASE_CA_CERT` and `STORAGE_PUBLIC_URL` in Vercel and redeploy.

## Environment variables

All are server only. `.env.example` describes the formats.

| Variable                                      | Purpose                                                       |
| --------------------------------------------- | ------------------------------------------------------------- |
| `USE_STATIC_CONTENT`                          | `true`: show the content of the repository, ignore the rest   |
| `DATABASE_URL`                                | Connection of the site. Without it, the repository is used    |
| `DIRECT_URL`                                  | Connection for migrations and content commands                |
| `DATABASE_CA_CERT`                            | Certificate authority of the database, as PEM text            |
| `STORAGE_PUBLIC_URL`                          | Base address of the photos. Without it, `/images`             |
| `SUPABASE_URL`                                | Project of the admin sign-in, and of the photo bucket         |
| `SUPABASE_SECRET_KEY`                         | Bucket access: uploads, export and import. Secret             |
| `SUPABASE_PUBLISHABLE_KEY`, `ADMIN_USER_ID`   | Turn on the admin API                                         |
| `SITE_URL`                                    | Canonical URL. On Vercel it defaults to the production domain |
| `WHATSAPP_NUMBER`                             | Contact and product inquiries                                 |
| `CONTACT_EMAIL`                               | Contact                                                       |
| `INSTAGRAM_URL`, `FACEBOOK_URL`, `TIKTOK_URL` | Profiles                                                      |

Channels without a value are not shown. Pages are static, so redeploy after changing a variable.

## Security headers

`next.config.ts` sends a Content Security Policy and the other security headers with every page and file. The policy only allows resources from this site: before adding analytics, embeds, external images or an API on another domain, add its origin to the matching directive, or the browser will block it.

## Deploy to Vercel

1. Push the repository to a Git provider.
2. In Vercel, choose **Add New > Project** and import it. The Next.js defaults are correct.
3. Add the contact variables under **Settings > Environment Variables**.
4. Deploy. Pushes to `main` update production and other branches get a preview.

After the first deployment, check `/`, `/en`, `/sitemap.xml` and the contact links.
