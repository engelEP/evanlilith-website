# Design direction

Visual source of truth for EvanLilith Press On Nails. Direction set with Taste Skill, polish follows Impeccable, motion follows Emil Kowalski's skills. Tokens live in `src/app/globals.css`; behavior and contracts in [docs/requirements.md](docs/requirements.md).

## Idea

The logo is a glossy sticker: lavender letters, thick ink outline, an orbit and a few sparkles. The nails are tiny detailed pictures. The page keeps the sticker graphics large, flat and few, so that the nails provide all the detail.

- **Sticker world:** flat lavender, ink outlines, Fredoka headlines, the orbit. Used to open and close the page.
- **Photo world:** white, mist and petal grounds with quiet type. Used wherever the visitor looks at nails.

## Fixed

Approved by the owner. Refine, do not replace: palette, Fredoka and Figtree, the hero concept (nail-shaped photo circled by the orbit), infinite carousels, product detail dialog, ES/EN switch.

## Composition

Every section answers one question and has its own silhouette. No two neighbors may share the same layout.

| Section | Question | Silhouette |
|---|---|---|
| Hero | What is this? | Lavender ground, headline and the orbiting nail |
| Products | Which design do I like? | Row of 4:5 photo cards, four up |
| Collections | What styles are there? | Wide flat color panels, one and a peek at a time: large name beside a fan of nail-shaped photos of that style |
| Gallery | How do they look up close? | One tall strip of photos at a shared height with their natural widths, bleeding to the screen edge |
| About | Who makes this? | Process photo bleeding off one side of the screen, one large sentence beside it |
| Contact | How do I ask? | Lavender ground again, centered, the orbit passing behind the headline, three drawn nails coming up from the footer |

The page of all the products is photo world: a white ground, a plain large title, and a mosaic of photos with only their name. The rest of a product is in its own page: the photo on one side, the name large and the facts on the other. Each large tile sits beside four small ones, and they alternate sides. On phones there are two columns and a large tile takes the whole width. A photo under 600 px wide would blur in a large tile, so there it sits inside the nail outline on lavender.

- Collection panels take their ground from the palette: lavender, petal, mist, white with an ink outline. Fanned photos use the nail outline from the hero at a small scale.
- Drawn nails: flat fills, ink outlines, only designs that exist in the photos. They appear only in the contact section and never replace a product photo.
- Small photos stay small. A 264 px crop is shown at about 300 CSS px in the desktop product row. It grows on phones, in the gallery strip and in dialogs, never beyond twice its size in dialogs.
- Scale changes once in the middle of the page: the gallery strip is the largest photography.

## Type

| Role | Style |
|---|---|
| Hero | Fredoka 500, fluid 40 to 74 px, line height 1.05 |
| Section title | Fredoka 500, 30 to 48 px |
| Collection name | Fredoka 500, 36 to 64 px |
| Card title | Fredoka 500, 20 px |
| Body | Figtree 400, 16 to 20 px, at most 65 characters, `text-wrap: pretty` |

## Motion

- Curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
- **Opening moment:** when the page opens, the orbit draws itself around the nail and the sparkles land as it closes. It runs once, in CSS, and never delays the hero image or the buttons.
- **Feedback** (press, hover, dialog): under 300 ms. Drawers may take up to 500 ms.
- The featured products advance on their own every 5 seconds, only while in view, until somebody uses them. The other carousels stay still.
- **Loading:** photos of the content, and tiles on their way, show a skeleton with their exact shape, breathing between two lilac tones. Logos and the photos of the design have none.
- No parallax, other idle loops or scroll hijacking.
- Hover motion only on devices that hover. Reduced motion keeps short opacity changes and removes movement.

### Scroll

Each section enters once, in its own way, 400 to 700 ms with `--ease-out`. The same fade repeated on every section is not allowed.

| Section | Entrance |
|---|---|
| Products | Visible cards rise a short distance in a quick, uneven cascade |
| Collections | The fan opens: the stacked nails spread to their resting angles |
| Gallery | The strip glides in from the right edge |
| About | The photo is uncovered from its outer edge, then the sentence settles |
| Contact | The orbit draws itself around the headline; the drawn nails come up and the flower opens, the butterfly flaps twice and the tulip grows |

- Headings stay still. Content is complete without JavaScript, never waits to be usable, and anything already on screen or passed by a jump link shows finished.
- The navbar marks the section in view and gains separation from the page once it scrolls.

### Mobile menu

The drawer slides in with `--ease-drawer` while the links follow in a short cascade, under 300 ms in total and overlapping the slide. It closes faster, as one piece. Links react to press and the current section is marked.

### Hover

| Element | Response |
|---|---|
| Navigation and text links | Underline draws from the left, leaves to the right |
| Buttons | Color shift; arrows move 2 px in their direction |
| Product card | Photo zooms gently and the name takes the link color |
| Collection panel | The fan opens slightly further |
| Gallery photo | Gentle zoom |
| Drawn nails | The flower turns, the wings fold or the tulip leans |
| Contact channels and language switch | Color shift, icon moves slightly |

## Avoid

Gradients, glass, glow, eyebrow labels, section numbers, badges, icon card grids, equal rows of cards in consecutive sections, stock imagery, claims the photos do not prove.
