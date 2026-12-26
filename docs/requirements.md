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
| Ink | `#120C18` | `foreground`, `primary` |
| Lavender | `#E6BCF8` | `brand` (added token), `brand-foreground` is ink |
| Violet | `#7A3D9C` | `link` (added token), `ring` |
| Mist | `#F8EEFC` | `secondary`, `muted` |
| Petal | `#F7DBE0` | `accent` |
| Mauve gray | `#65586D` | `muted-foreground` |
| White | `#FFFFFF` | `background`, `card` |

- Headings use Fredoka (500), body uses Figtree, both through `next/font/google`.
- Pill buttons, 24 px radius on image cards, thin borders, almost no shadow.
- Light theme only.
- Signature element: a nail-shaped photo circled by the orbit from the logo, with four-point sparkles. The orbit appears only in the hero and the contact section; the nail outline also frames the small photos in the collection panels.
- The logo has a white background, so it always sits on white.

## 3. Sections

Order: navbar, hero, featured products, collections, gallery, about, contact, footer.

| Section | Requirements |
|---|---|
| Navbar | Sticky, logo, section links, locale switcher, "Consultar" action, accessible mobile menu |
| Hero | Lavender ground, `h1`, short text, two actions, signature photo |
| Featured products | Carousel of product cards: photo, name, description, price only when defined, inquiry link. The whole card opens the product detail |
| Collections | Carousel of wide color panels: large name, description and up to three photos of that style |
| Gallery | Carousel of photos at a shared height and natural width that open in an accessible lightbox with previous and next controls |
| About | Process photo and brand message limited to what the photos show |
| Contact | Only configured channels; a neutral message when there are none; decorative drawn nails |
| Footer | Logo, navigation, configured channels, copyright |

## 4. Domain contracts

Accessors return copy already resolved for the locale, so components never see translation objects.

```ts
interface ImageAsset { src: string; alt: string; width: number; height: number }

interface Product {
  id: string;
  name: string;
  description: string;
  image: ImageAsset;
  category: CategoryId;
  featured: boolean;
  price?: Price; // { amount: number; currency: string }
}

interface Category { id: CategoryId; name: string; description: string; images: ImageAsset[] }

interface GalleryItem { id: string; image: ImageAsset }

interface ContactChannel { id: ContactChannelId; href: string }
```

Provisional categories: raised flowers, painted flowers, landscapes, butterflies.

## 5. Shared carousel

`ContentCarousel` in `components/common/` wraps the shadcn/ui carousel (Embla):

- Product and collection slides are server-rendered and passed in. The gallery is its own client component, because its slides open the lightbox.
- Touch drag, previous and next buttons, arrow keys.
- Visible slides adapt to the viewport and hint at the next slide on mobile.
- Infinite: after the last slide comes the first one, in both directions, by drag, buttons and keys. Slide sizes leave at least one slide out of view so that every carousel can loop.
- If there are too few slides to loop, controls are disabled at the ends and hidden when all slides fit.
- Movement is slow and eased. Slides scale and fade gently as they enter or leave the viewport, driven by scroll position.
- Autoplay: advances one position every 5 seconds while at least half of it is on screen. It waits while the visitor hovers, drags, moves through it by keyboard or has a dialog open, and has a pause button (WCAG 2.2.2). With reduced motion it starts paused.
- Labels come from the dictionary.
- Under `prefers-reduced-motion`, transitions are instant and slides do not scale or fade.

### Product detail

Selecting a product card opens an accessible dialog with the large photo, name, collection, description, price when defined and the inquiry action. The inquiry link on the card keeps working on its own. Dragging the carousel never opens the detail, keys pressed inside the dialog never move the carousel, and closing returns focus to the card.

## 6. Environment

All variables are optional and server only. An invalid value fails the build with a clear message.

| Variable | Format |
|---|---|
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
