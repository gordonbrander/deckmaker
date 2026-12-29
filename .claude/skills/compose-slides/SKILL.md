---
name: compose-slides
description: Write or edit slide decks in this repo using its dk- HTML tags (dk-deck, dk-page, dk-vstack, dk-hstack, dk-columns, dk-grid, dk-furniture and so on). Use when asked to make a deck, add, lay out or restyle a slide, or turn notes or an outline into slides.
---

# Compose slides

A deck is one hand-written HTML file. Each `<dk-page>` is a 1920×1080 slide that scales to fit the window. Compose the tags below. Don't add new components, and only write CSS when no tag, attribute or class does the job.

`src/styles.ts` is the source of truth for tokens (colors, type and spacing), plain HTML elements and utility classes. `index.html` is a working demo. If either disagrees with this file, trust them.

## Before writing

1. Settle the story first: one idea per slide, and a heading that states the point ("Signups doubled in March", not "Signups").
2. Use only facts, figures and quotes from the user's material. Where something is missing, ask or leave an obvious placeholder.
3. Edit the file the user names. For a new deck, make a new `.html` file in the repo root rather than overwriting `index.html`. The dev server serves it at `/<name>.html`; `npm run build` only includes `index.html`.

## File skeleton

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Deck title</title>
    <style>
      /* Hide raw content until the components load. */
      dk-deck:not(:defined) { visibility: hidden; }
    </style>
    <script type="module">
      import { adoptStyles, styles } from "slides";
      adoptStyles(styles);
    </script>
  </head>
  <body>
    <dk-deck>
      <!-- dk-page elements, as direct children -->
    </dk-deck>
  </body>
</html>
```

## Tags

| Tag | What it does |
|---|---|
| `dk-page` | One slide. Direct children each fill the slide and stack on top of each other, later ones in front. |
| `dk-pad` | The standard slide margin. Takes **one** child. Nothing is padded without it, or without `class="pad"`, which adds the same margin to a layout tag directly: `<dk-vstack class="pad">`. Use one or the other, not both, and never put `pad` on `dk-page`: it does nothing on screen and breaks printing. |
| `dk-vstack` | Vertical stack. `valign="start"`, `valign="center"` (the default) or `valign="end"` places the content at the top, middle or bottom. |
| `dk-hstack` | A row of items, each as wide as its content. Takes the same `valign`. For equal widths use `dk-columns`. |
| `dk-spacer` | Empty. Fills the free space in a `dk-vstack` or `dk-hstack`, pushing what follows to the far end. Use several to share the space equally. |
| `dk-columns` | Every child is an equal column. For ⅓ + ⅔, put `style="grid-column: span 2"` on the wide child. |
| `dk-grid` | 12 columns × 6 rows. Place children with `style="grid-area: row-start / col-start / row-end / col-end"`. |
| `dk-furniture` | Header and footer (`slot="header"`, `slot="footer"`) laid over a body that fills the slide. The header and footer sit centered in the slide margin, so a padded body never touches them. The body isn't padded. |
| `dk-nav` | A row with `slot="start"`, `slot="center"` and `slot="end"`. Use it as a `dk-furniture` header or footer. |
| `dk-page-n` | The current slide number. |
| `dk-cover-image` | Wraps an `img` or `video` and crops it to fill its box. |
| `dk-speaker-notes` | Hidden notes. Put it directly inside `dk-page`. |
| `dk-post-fx` | Draws its content through visual effects. See "Post effects". |

`dk-vstack`, `dk-hstack`, `dk-columns`, `dk-grid` and `dk-nav` take `gap="sm"`, `gap="normal"` (the default), `gap="lg"` or `gap="none"`. It isn't inherited. Use `sm` to group things that belong together and `lg` to separate groups.

Reach for `dk-vstack` first, then `dk-hstack` or `dk-columns`. Use `dk-grid` only when those can't express the layout.

## Text

Use plain HTML elements. They are already styled:

- `h1`, `h2`: heading size (112px). `h1` for the title slide, `h2` for the rest.
- `h3`, `h4`: bold, body size (40px).
- `p`, lists, and everything else: body size (40px).
- `small`: small (28px) and muted. `pre` is small too.
- `dk-furniture` headers and footers: extra small (20px).

To make an element look different from its tag, use a class: `heading`, `body`, `sm`, `xsm`, `sans` (the default), `serif`, `center`, `right`. `sm` and `xsm` only set the size, so they combine: `class="heading sm"`. `serif`, `sans`, `center` and `right` also work on a container such as `dk-vstack`, or on `dk-page` for the whole slide.

To round corners, use `rounded-sm` (8px), `rounded` (16px), `rounded-lg` (32px) or `rounded-xl` (64px) on any box. They also clip what's inside to the corners.

## Fit

Anything that doesn't fit is cut off or overlaps, with no warning. The space inside `dk-pad` is 1728×888.

- Headings hold about 30 characters per line at full width, and half that in a half-width column. Aim for one line, two at most.
- One row of a padded `dk-grid` holds one line of heading. Give a two-line heading two rows.
- Around five short bullets or three short paragraphs is plenty. If a slide is too full, split it or cut words. Don't shrink the text.

## Post effects

Only use these when asked. Wrap all of a slide's content in `dk-post-fx` and put effect tags inside. They run top to bottom, each on the result of the one before:

```html
<dk-page id="title">
  <dk-post-fx>
    <dk-fx-bloom threshold="0.7"></dk-fx-bloom>
    <dk-fx-crt></dk-fx-crt>
    <dk-vstack class="pad">…</dk-vstack>
  </dk-post-fx>
</dk-page>
```

| Tag | Attributes |
|---|---|
| `dk-fx-bloom`, `dk-fx-halation` (warm glow) | `threshold`, `intensity`, `size`. For dark slides: they wash out light ones. |
| `dk-fx-fringe` (split colors) | `intensity` |
| `dk-fx-vignette` | `intensity`, `start`, `stop` |
| `dk-fx-grain` | `intensity`, `size` |
| `dk-fx-crt` | `curve`, `scanlines` |
| `dk-fx-vhs` | `wobble`, `smear`, `noise` |
| `dk-fx-glitch` | `interval`, `duration`, `distance` |
| `dk-fx-halftone`, `dk-fx-dither`, `dk-fx-pixelate`, `dk-fx-ascii` | `size`. All but halftone make body text hard to read. |
| `dk-fx-wave` | `height`, `count`, `speed` |
| `dk-fx-underwater` | `height`, `light`, `speed` |
| `dk-fx-motion-blur` | `duration`, `intensity`. Only shows on moving content. |
| `dk-fx-ripple` (on click) | `height`, `speed`, `duration` |
| `dk-fx-magnifier` (follows the pointer) | `zoom`, `size` |

`index.html` shows each one. They need a recent Chrome; other browsers and PDFs show the plain slide.

## Patterns

Title:

```html
<dk-page id="title">
  <dk-pad>
    <dk-vstack>
      <h1>Deck title</h1>
      <p>One line on what this is about.</p>
      <small>Name, date</small>
    </dk-vstack>
  </dk-pad>
  <dk-speaker-notes>What to say here.</dk-speaker-notes>
</dk-page>
```

Heading over columns:

```html
<dk-page id="three-points">
  <dk-pad>
    <dk-vstack gap="lg">
      <h2>Three things changed</h2>
      <dk-columns>
        <dk-vstack gap="sm">
          <h3>First</h3>
          <p>A short explanation.</p>
        </dk-vstack>
        <dk-vstack gap="sm">
          <h3>Second</h3>
          <p>A short explanation.</p>
        </dk-vstack>
        <dk-vstack gap="sm">
          <h3>Third</h3>
          <p>A short explanation.</p>
        </dk-vstack>
      </dk-columns>
    </dk-vstack>
  </dk-pad>
</dk-page>
```

Columns center their contents, so uneven columns don't line up at the top. When text lengths differ, add `valign="start"` to each column's stack.

Text beside an image, one third to two thirds. `flex: 1` makes the columns fill the height left under the heading, which images need:

```html
<dk-page id="text-and-image">
  <dk-pad>
    <dk-vstack>
      <h2>The image does the work</h2>
      <dk-columns style="flex: 1">
        <dk-vstack>
          <p>A sentence or two about it.</p>
        </dk-vstack>
        <dk-cover-image style="grid-column: span 2">
          <img src="./hills.svg" alt="Purple hills at dusk">
        </dk-cover-image>
      </dk-columns>
    </dk-vstack>
  </dk-pad>
</dk-page>
```

Header, footer and a half-bleed image. Only the text side gets a `dk-pad`. Header and footer text that sits on the image needs its own color:

```html
<dk-page id="half-bleed">
  <dk-furniture>
    <dk-nav slot="header">
      <div slot="start">Section title</div>
      <dk-page-n slot="end" style="color: hsl(0 0% 100%)"></dk-page-n>
    </dk-nav>
    <dk-columns>
      <dk-pad>
        <dk-vstack>
          <h2>Half-bleed</h2>
          <p>The image runs to the edge.</p>
        </dk-vstack>
      </dk-pad>
      <dk-cover-image>
        <img src="./hills.svg" alt="Purple hills at dusk">
      </dk-cover-image>
    </dk-columns>
  </dk-furniture>
</dk-page>
```

Text over a full-bleed image. The order matters: image first, text after it:

```html
<dk-page
  id="cover"
  style="--background: hsl(245 45% 12%); --foreground: hsl(0 0% 100%)"
>
  <dk-cover-image>
    <img src="./hills.svg" alt="Purple hills at dusk">
  </dk-cover-image>
  <dk-pad>
    <dk-vstack valign="start">
      <h2>Text over a photo</h2>
      <p>Keep it over a calm part of the image.</p>
    </dk-vstack>
  </dk-pad>
</dk-page>
```

## Images

Keep image files in the repo and link to them with relative paths. Every `img` needs `alt`; use `alt=""` if it's decoration. Use `dk-cover-image` for photos. It crops, so for diagrams, charts and logos add `style="object-fit: contain"` to the `img`.

## Restyling

- Override tokens rather than properties: on `dk-page` for one slide, on `dk-deck` for the whole deck. The common ones are `--background`, `--foreground`, `--primary`, `--muted`, `--font-body` and `--font-heading`. For a serif deck, set both fonts to `var(--font-serif)` on `dk-deck`.
- Color names follow shadcn/ui: a bare name is a background and `-foreground` is the text on it. Set them in pairs: `--background` with `--foreground`, `--primary` with `--primary-foreground`. `--muted` is a subtle box background, not muted text; that is `--muted-foreground`.
- `--muted`, `--muted-foreground` and `--border` follow the text color, so they rarely need setting.
- Slides are dark by default: light text on black. For a light slide, set `--background: hsl(0 0% 100%); --foreground: hsl(222 30% 12%)`, plus `--primary: hsl(222 80% 48%)` if it has links.
- To change spacing, set `--gap`, `--gap-sm`, `--gap-lg` or `--slide-padding` on `dk-deck` or `dk-page`. For a single element use the plain property, `style="gap: …"`, because a variable also changes everything nested inside.
- Write lengths as multiples of the unit, `calc(var(--unit) * 8)`, and colors as `hsl()`.
- Set `font-size` and `line-height` together. Line heights are fixed lengths, so they don't follow the size.
- Any CSS in the deck's own `<style>` beats the defaults, including the components' own styles, without `!important`.

## Links between slides

Give slides a short, unique `id` and link with `<a href="#?id=cover">`. `#?n=3` also works, but breaks when slides move.

## Check your work

1. Run `npm run dev` if it isn't already running, and open the deck.
2. Look at every slide you touched, at `#?id=<id>` or `#?n=<number>`. With no browser available, say the slides haven't been checked visually.
3. Run this in the page to list content that spills out of its container. It doesn't catch everything, such as overlapping grid areas, so still look:

```js
const spills = [];
for (const [i, page] of [...document.querySelectorAll("dk-page")].entries()) {
  location.replace(`#?n=${i + 1}`);
  await new Promise((done) => setTimeout(done, 200));
  for (const el of page.querySelectorAll("*")) {
    const box = el.getBoundingClientRect();
    const parent = el.parentElement.getBoundingClientRect();
    if (!box.width || !el.parentElement.localName.startsWith("dk-")) continue;
    if (box.top < parent.top - 1 || box.bottom > parent.bottom + 1 ||
        box.left < parent.left - 1 || box.right > parent.right + 1 ||
        el.scrollWidth > el.clientWidth + 1 && el.clientWidth) {
      spills.push(`slide ${i + 1}: <${el.localName}> ${el.textContent.trim().slice(0, 40)}`);
    }
  }
}
spills;
```
