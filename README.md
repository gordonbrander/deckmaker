# Deckmaker

Slide decks written by hand in HTML, using a small set of `dk-` tags. Built with [Lit](https://lit.dev) and [Vite](https://vite.dev).

```html
<dk-deck>
  <dk-page id="intro">
    <dk-pad>
      <dk-vstack>
        <h1>Slides are just HTML</h1>
        <p>A small set of tags for writing decks by hand.</p>
      </dk-vstack>
    </dk-pad>
    <dk-speaker-notes>Notes stay hidden.</dk-speaker-notes>
  </dk-page>
</dk-deck>
```

## Getting started

```sh
npm install
npm run dev
```

Open the URL it prints to see the demo deck, [`index.html`](index.html), which shows the layouts and effects. Edit it, or copy it to a new `.html` file next to it and open `/<name>.html`. `npm run build` type-checks and builds `index.html` into `dist/`. `npm test` runs the tests.

## Presenting

| Key | |
|---|---|
| Arrows, Page Up/Down, Space | Move between slides |
| Home, End | First, last slide |
| O | Overview |
| L | Laser pointer |

Link to a slide by id (`#?id=intro`) or number (`#?n=2`). To export a PDF, print from the browser.

## Tags

Each `dk-page` is a 1920×1080 slide, scaled to fit the window. Its direct children stack on top of each other.

- **Layout:** `dk-pad`, `dk-vstack`, `dk-hstack`, `dk-spacer`, `dk-columns`, `dk-grid`
- **Header and footer:** `dk-furniture`, `dk-nav`, `dk-page-n`
- **Content:** `dk-cover-image`, `dk-speaker-notes`
- **Effects:** `dk-post-fx`, with `dk-fx-` tags inside

The [compose-slides skill](.claude/skills/compose-slides/SKILL.md) documents every tag, attribute and text class. Claude Code can use it to write slides for you.

## Styling

Colors, type and spacing are CSS variables, all defined in [`src/styles.ts`](src/styles.ts). The defaults are in a cascade layer, so your own CSS wins:

```html
<style>
  dk-deck { --primary: hsl(200 90% 60%); }
</style>
```

## Post effects

Effects run top to bottom, each on the result of the one before:

```html
<dk-post-fx>
  <dk-fx-bloom></dk-fx-bloom>
  <dk-fx-crt></dk-fx-crt>
  <dk-vstack class="pad">…</dk-vstack>
</dk-post-fx>
```

They use the experimental [HTML-in-Canvas](https://github.com/WICG/html-in-canvas) API, so they need a recent version of Chrome. Other browsers and PDFs show the plain slide.
