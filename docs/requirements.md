# Landing page requirements

Scope of the first version. General practices are in [CLAUDE.md](../CLAUDE.md) and the visual direction is in [DESIGN.md](../DESIGN.md).

## 1. Localization

| Requirement | Decision |
|---|---|
| Default language | Spanish at `/` |
| Second language | English at `/en` |
| Routing | `src/app/[locale]/`, both locales statically generated, unknown locales return 404 |
| Clean default URL | `next.config.ts` rewrites `/` to `/es` and permanently redirects `/es` to `/` |
| Switcher | `ES / EN` control in the navbar and mobile menu, built from links, current locale marked with `aria-current` |
| SEO | `<html lang>`, canonical, `hreflang` (`es`, `en`, `x-default`), Open Graph locale |

No i18n library. The Spanish dictionary defines the shape and the English one must satisfy the same type, so a missing translation is a compile error.

## 2. Design tokens

| Token | Value | shadcn/ui role |
|---|---|---|
| Ink | `#3A1D4A` | `foreground` |
| Lavender | `#E3D3FA` | `brand` (added token), `brand-foreground` is ink |
| Violet | `#7A3D9C` | `link` (added token), `ring` |
| Mist | `#F8F3FE` | `secondary`, `muted` |
| Petal | `#FADFE6` | `accent`, `primary` |
| Rose | `#F0A9C0` | `trim` (added token): borders and hover |
| Mauve gray | `#6A5676` | `muted-foreground` |
| White | `#FFFFFF` | `background`, `card` |

- Headings use DynaPuff (500), body uses Figtree, both through `next/font/google`.
- Pill buttons, 24 px radius on image cards, thin pink borders, almost no shadow.
- Light theme only.
- Signature element: a nail-shaped photo circled by the orbit from the logo, with four-point sparkles. The orbit appears only in the hero and the contact section; the nail outline also frames the small photos in the collection panels.
- The logo has a white background, so it always sits on white.

## 3. Sections

Order: navbar, hero, featured products, collections, gallery, about, contact, footer.

| Section | Requirements |
|---|---|
| Navbar | Sticky, logo, section links, locale switcher, "Consultar" action, accessible mobile menu |
| Hero | Lavender ground, `h1`, short text, two actions, signature photo |
| Featured products | Carousel of product cards and a link to all of them: photo, name, description, price only when defined, inquiry link. The whole card opens the product detail. On phones the description is only in the detail |
| Collections | Bento of color panels, all in view: name, description and up to three photos of that style. On phones and tablets the small panels show only the name. Each one opens the page of all the products with that collection |
| Gallery | Wall of up to 10 photos in several sizes, edge to edge, that open in an accessible lightbox with previous and next controls |
| About | Process photo and brand message limited to what the photos show |
| Contact | Only configured channels; a neutral message when there are none; decorative drawn nails |
| Footer | Logo, navigation with sections and collections, configured channels, copyright |

## 4. Domain contracts

Content accessors are asynchronous and return copy already resolved for the locale, so components never see translation objects. They read the database when `DATABASE_URL` is set, and the repository otherwise or with `USE_STATIC_CONTENT=true`.

```ts
interface ImageAsset { src: string; alt: string; width: number; height: number }

interface Product {
  id: string; // the slug
  name: string;
  description: string;
  image: ImageAsset;
  category: string; // id of its category
  featured: boolean;
  price?: Price; // { amount: number; currency: string }
}

type PanelTheme = "lavender" | "petal" | "mist" | "outline";

interface Category { id: string; name: string; description: string; theme: PanelTheme; images: ImageAsset[] }

interface GalleryItem { id: string; image: ImageAsset }

interface ContactChannel { id: ContactChannelId; href: string }
```

Categories are content. The provisional ones are raised flowers, painted flowers, landscapes and butterflies, and `theme` picks the ground of each panel.

From the database, only published products are shown. The home page has the featured ones, in their saved order, 10 at most. A published product without a photo or a text in both languages fails the build.

### All the products

`/productos` and `/en/products` list every published product, newest first.

- The page is static and comes with its first 20 products, so it opens at once. The next ones come from `GET /api/products` as the visitor scrolls, 20 at a time.
- A tile shows the photo and the name only, and opens the page of the product.
- Coming back from a product finds the same products in the same place.
- Search by name (it waits 300 ms after the last key) and a filter by collection, both done by the server. `?collection=<slug>` in the address picks the collection, and the filter keeps it up to date. Without one, or with an unknown one, every product is shown. The link back from a product keeps the collection.
- While something loads, tiles with the same shape hold its place. If it fails, a message and a button to try again.
- `GET /api/products` is public and read only: it takes `locale`, `search`, `collection` and `cursor`, and shares each answer for a minute.

### Page of a product

`/productos/<slug>` and `/en/products/<slug>` show the photo, name, collection, description, price when defined and the inquiry action. Each page is generated on its first visit and kept until the product changes. A product that is not published answers `404`, with a link to the others. Shared links show the photo of the product.

### Navigation

Two pages at the same level: Home, with its sections in a submenu, and Products, with its collections (`NAV_COLLECTIONS_MAX`) in another. The names of the pages are links. A submenu opens with the pointer, or with its own button for touch and keyboard, and closes with Escape. The mobile menu fills the screen and shows both lists. The language switch stays on the page the visitor is on.

## 5. Shared carousel

`ContentCarousel` in `components/common/` wraps the shadcn/ui carousel (Embla):

- Used only by the featured products. Their slides are server-rendered and passed in.
- Touch drag, previous and next buttons, arrow keys.
- Visible slides adapt to the viewport and hint at the next slide on mobile.
- Infinite: after the last slide comes the first one, in both directions, by drag, buttons and keys. Slide sizes leave at least one slide out of view so that it can loop.
- If there are too few slides to loop, controls are disabled at the ends and hidden when all slides fit.
- Movement is slow and eased. Slides scale and fade gently as they enter or leave the viewport, driven by scroll position.
- Autoplay, only for the featured products: advances one position every 5 seconds while at least half of it is on screen. It waits while the visitor points at it, moves through it by keyboard or has a dialog open. There is no pause button, by decision of the owner, so the first press or key inside it stops it for good (WCAG 2.2.2 asks for a way to stop it). With reduced motion it never starts.
- At most 10 slides (`HOME_SECTION_MAX`), like every section of the home page.
- Labels come from the dictionary.
- Under `prefers-reduced-motion`, transitions are instant and slides do not scale or fade.

### Product detail

Selecting a card of the featured products opens an accessible dialog with the large photo, name, collection, description, price when defined and the inquiry action. The inquiry link on the card keeps working on its own. Dragging the carousel never opens the detail, keys pressed inside the dialog never move the carousel, and closing returns focus to the card.

## 6. Environment

All variables are server only, and optional unless said. An invalid value fails the build with a clear message that never repeats a secret.

| Variable | Format |
|---|---|
| `USE_STATIC_CONTENT` | `true` or `false` (default) |
| `DATABASE_URL` | `postgresql://` connection string. Without it, the content of the repository is used |
| `DATABASE_CA_CERT` | PEM text of the certificate authority of the database |
| `STORAGE_PUBLIC_URL` | `https` base address of the photos in the database. Without it, `/images` |
| `SUPABASE_URL` | `https` project URL. Required by the admin API |
| `SUPABASE_SECRET_KEY` | `sb_secret_…`. Secret: required by the admin API, and by export and import with a bucket |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |
| `ADMIN_USER_ID` | UUID of the only user the admin API accepts |
| `SITE_URL` | Absolute URL. Falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000` |
| `WHATSAPP_NUMBER` | Digits only, with country code |
| `CONTACT_EMAIL` | Email address |
| `INSTAGRAM_URL`, `FACEBOOK_URL`, `TIKTOK_URL` | `https` profile URL |

With a WhatsApp number, a product inquiry opens WhatsApp with a message naming the product. Without one, it links to the contact section.

## 7. Acceptance

- `pnpm validate` passes with no warnings.
- No horizontal page scroll from 360 to 1440 px.
- The page works by keyboard, and the lightbox and mobile menu trap and restore focus.
- `/` and `/en` contain no text in the wrong language.
- No console or hydration errors.
