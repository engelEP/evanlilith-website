# EvanLilith Press On Nails

Landing page for a press-on nail business, in Spanish (`/`) and English (`/en`). Built with Next.js, React, TypeScript, Tailwind CSS and shadcn/ui. It has no backend: content lives in typed files.

- Project practices: [CLAUDE.md](CLAUDE.md)
- Requirements and contracts: [docs/requirements.md](docs/requirements.md)
- Visual direction and motion: [DESIGN.md](DESIGN.md)

## Run locally

Requires Node.js 26, pinned in `.nvmrc` and `.node-version`, and [pnpm](https://pnpm.io/installation) 10.

```bash
nvm install
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000. Every variable is optional.

## Scripts

| Script                              | Purpose                             |
| ----------------------------------- | ----------------------------------- |
| `pnpm dev`                          | Development server                  |
| `pnpm build` / `pnpm start`         | Production build and server         |
| `pnpm lint`                         | ESLint, no warnings allowed         |
| `pnpm format` / `pnpm format:check` | Prettier                            |
| `pnpm typecheck`                    | TypeScript                          |
| `pnpm test`                         | Vitest                              |
| `pnpm validate`                     | All checks, same as `./pre-push.sh` |

## Checks before pushing

`pnpm install` enables a Git hook that runs `pre-push.sh` on every push: Prettier, ESLint, TypeScript, tests and build. A failure stops the push. To run the same checks by hand:

```bash
./pre-push.sh
```

If Node.js 26 fails with `libatomic.so.1: cannot open shared object file` on Debian, Ubuntu or WSL, run `sudo apt install libatomic1`.

## Update content

| What                | Where                                     |
| ------------------- | ----------------------------------------- |
| Products, prices    | `src/data/products.ts`                    |
| Collections         | `src/data/categories.ts`                  |
| Gallery             | `src/data/gallery.ts`                     |
| Photos and alt text | `public/images/` and `src/data/images.ts` |
| Interface copy      | `src/i18n/dictionaries/es.ts` and `en.ts` |
| Contact channels    | Environment variables                     |
| Colors, radii       | `src/app/globals.css`                     |

Product photos are currently crops of one group photo, about 264 px wide. Replace them with one photo per design, 4:5 and at least 1000 px wide, and update `width` and `height` in `images.ts`.

To show a price, add `price: { amount: 10, currency: "USD" }` to the product.

## Environment variables

All are server only. `.env.example` describes the formats.

| Variable                                      | Purpose                                                       |
| --------------------------------------------- | ------------------------------------------------------------- |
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
