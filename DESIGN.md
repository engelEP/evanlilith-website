# Design direction

Visual source of truth for EvanLilith Press On Nails. Direction set with Taste Skill, polish follows Impeccable, motion follows Emil Kowalski's skills. Tokens live in `src/app/globals.css`; behavior and contracts in [docs/requirements.md](docs/requirements.md).

## Idea

The logo is a glossy sticker: lavender letters, thick ink outline, an orbit and a few sparkles. The nails are tiny detailed pictures. The page keeps the sticker graphics large, flat and few, so that the nails provide all the detail.

- **Sticker world:** flat lavender, ink outlines, DynaPuff headlines, the orbit. Used to open and close the page.
- **Photo world:** white, mist and petal grounds with quiet type. Used wherever the visitor looks at nails.

## Fixed

Approved by the owner. Refine, do not replace: palette, DynaPuff and Figtree, the hero concept (nail-shaped photo circled by the orbit), one infinite carousel (the featured products), product detail dialog, ES/EN switch.

## Composition

Every section answers one question and has its own silhouette. No two neighbors may share the same layout.

| Section | Question | Silhouette |
|---|---|---|
| Hero | What is this? | Lavender ground, headline and the orbiting nail |
| Products | Which design do I like? | Row of 4:5 photo cards, four up |
| Collections | What styles are there? | Bento of flat color panels in three sizes, all in view: the name and a fan of nail-shaped photos of that style |
| Gallery | How do they look up close? | Wall of photos in several sizes, edge to edge, with no text |
| About | Who makes this? | Process photo bleeding off one side of the screen, one large sentence beside it |
| Contact | How do I ask? | Lavender ground again, centered, the orbit passing behind the headline, three drawn nails coming up from the footer |

The page of all the products is photo world: a white ground, a plain large title, and a mosaic of photos with only their name. The rest of a product is in its own page: the photo on one side, the name large and the facts on the other. Each large tile sits beside four small ones, and they alternate sides. On phones there are two columns and a large tile takes the whole width. A photo under 600 px wide would blur in a large tile, so there it sits inside the nail outline on lavender.

- The bento fills its rows with any number of collections (`lib/bento.ts`), and its large panel changes sides in each block. Every panel opens the designs of its collection.
- The wall fills its rows with any number of photos up to 10 (`lib/photo-wall.ts`). Photos are cropped to their tile and shown whole when opened. They should be at least 1200 px wide: small ones blur in the large tiles.
- Collection panels take their ground from the palette: lavender, petal, mist, white with the pink border. Fanned photos use the nail outline from the hero at a small scale.
- Drawn nails: flat fills, ink outlines, only designs that exist in the photos. They appear only in the contact section and never replace a product photo.
- Small photos stay small. A 264 px crop is shown at about 300 CSS px in the desktop product row. It grows on phones, on the gallery wall and in dialogs, never beyond twice its size in dialogs.
- Scale changes once in the middle of the page: the gallery wall is the largest photography.

## Type

DynaPuff has the inflated letters of the logo. It is only for titles, names and the menu: everything that is read, and the buttons, use Figtree.

| Role | Style |
|---|---|
| Hero | DynaPuff 500, fluid 40 to 74 px, line height 1.05 |
| Section title | DynaPuff 500, 30 to 48 px |
| Collection name | DynaPuff 500, 36 to 64 px |
| Card title | DynaPuff 500, 20 px |
| Body | Figtree 400, 16 to 20 px, at most 65 characters, `text-wrap: pretty` |

## Motion

- Curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
- **Opening moment:** when the page opens, the orbit draws itself around the nail and the sparkles land as it closes. It runs once, in CSS, and never delays the hero image or the buttons.
- **Feedback** (press, hover, dialog): under 300 ms. Drawers may take up to 500 ms.
- The featured products advance on their own every 5 seconds, only while in view, until somebody uses them.
- **Gallery wall:** every 2 to 4.5 seconds one loaded photo in view, at random, makes a small gesture: a whole turn, a slow zoom, a look to both sides or a wiggle. The back of the card is lavender with the sparkle of the logo. Never on the photo being pointed at or focused, nor behind a dialog, and never with reduced motion.
- **Loading:** photos of the content, and tiles on their way, show a skeleton with their exact shape, breathing between two lilac tones. Logos and the photos of the design have none.
- No parallax, idle loops other than these two or scroll hijacking.
- Hover motion only on devices that hover. Reduced motion keeps short opacity changes and removes movement.

### Scroll

Each section enters once, in its own way, 400 to 700 ms with `--ease-out`. The same fade repeated on every section is not allowed. The gallery is the exception: its photos enter one by one, up to 900 ms, also when a link leads to the section.

| Section | Entrance |
|---|---|
| Products | Visible cards rise a short distance in a quick, uneven cascade |
| Collections | The fan opens: the stacked nails spread to their resting angles |
| Gallery | Photos arrive like cards, each in its own way the first time it is seen: turned over, dealt, or zoomed |
| About | The photo is uncovered from its outer edge, then the sentence settles |
| Contact | The orbit draws itself around the headline; the drawn nails come up and the flower opens, the butterfly flaps twice and the tulip grows |

- Headings stay still. Content is complete without JavaScript, never waits to be usable, and anything already on screen or passed by a jump link shows finished.
- The menus mark the section in view.

### Borders and buttons

Black lines and fills fight the pastels, so the interface has none. Ink is a dark plum, never black. It stays for text, icons and the drawn identity: logo, orbit, sparkles and nail outlines.

- **Border:** a 2 px soft pink line (`--trim`), never thicker, the `trim` utility. Two white glints run around it once when it appears, and keep running while it is pointed at or focused with the keyboard. At rest it is all pink, so it never breaks on white. `components/common/sticker.tsx` puts it on any element; buttons already wear it. Do not write another border for a control.
- **Main action:** petal sticker (`bg-primary`, the same pale pink as `bg-accent`). One per group.
- **Other actions:** white.
- **Hover:** every control fills with `bg-trim`, the pink of its border, whatever its ground. It stands out from white, petal and lavender, and ink on it reads at 7:1. Text links keep their underline.

### Menus

The bar floats over the page like a sticker: white, with the pink border, fully round. It gains a soft shadow once the page scrolls. The page being visited keeps a lavender pill and a sparkle; a pink one (`bg-trim`) grows behind the page being pointed at.

- **Home submenu:** five painted nails with the lengths of a hand, one per section, each with its own polish and sticker. They come up one after another.
- **Products submenu:** the collections (6 at most) on their own grounds with their first photo, and a button to every design.
- **On phones** the menu is a full lavender page that grows like a drop of polish from its button in 480 ms, and goes back in 260 ms. The same nails stand beside the sections, and the collections scroll sideways.
- **Footer:** petal ground, the logo on its own white sticker, and the links of the menus as pills with a nail (`NailChip`).
- Painted nails are plain polish with a sticker. They never copy a design, so nobody takes them for a product.

### Hover

| Element | Response |
|---|---|
| Navigation | A pill grows behind the page; the nail of a section rises and tilts |
| Text links | Underline draws from the left, leaves to the right |
| Main button | Fills with pink and rises 2 px over a soft shadow; pressed, it shrinks back |
| Other buttons, pills and filters | Fill with pink; arrows move 2 px in their direction |
| Product card | Photo zooms gently and the name takes the link color |
| Collection panel | A pink border; the fan opens slightly further; the arrow moves 2 px |
| Gallery photo | Gentle zoom |
| Drawn nails | The flower turns, the wings fold or the tulip leans |
| Contact channels and language switch | Color shift, icon moves slightly |

## Avoid

Gradients other than the glints of the border, glass, glow, eyebrow labels, section numbers, badges, icon card grids, equal rows of cards in consecutive sections, stock imagery, claims the photos do not prove.
