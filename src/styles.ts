import { css, type CSSResult } from "lit";

/** Adopt a stylesheet into a document or shadow root, once. */
export function adoptStyles(
  styles: CSSResult | CSSStyleSheet,
  host: DocumentOrShadowRoot = document,
): void {
  const sheet = styles instanceof CSSStyleSheet ? styles : styles.styleSheet!;
  if (host.adoptedStyleSheets.includes(sheet)) return;
  host.adoptedStyleSheets = [...host.adoptedStyleSheets, sheet];
}

/** Default styles. Layered, so any unlayered author CSS wins. */
export const styles = css`
  @layer deck {
    @page {
      size: 1920px 1080px;
      margin: 0;
    }

    body:has(> dk-deck) {
      margin: 0;
    }

    /* Components */

    dk-deck {
      --unit: 4px;

      /* As in shadcn/ui: a bare name is a background, and -foreground is
         the text that goes on it. */
      --background: hsl(0 0% 0%);
      --foreground: hsl(0 0% 95%);
      --primary: hsl(222 90% 70%);
      --primary-foreground: hsl(0 0% 0%);
      /* currentColor resolves where these are used, so they follow the
         text color of each slide. */
      --muted: hsl(from currentColor h s l / 0.05);
      --muted-foreground: hsl(from currentColor h s l / 0.7);
      --border: hsl(from currentColor h s l / 0.2);
      --letterbox: hsl(0 0% 8%);

      --font-sans: system-ui, sans-serif;
      --font-serif: ui-serif, Georgia, serif;
      --font-body: var(--font-sans);
      --font-heading: var(--font-body);
      --font-mono: ui-monospace, monospace;

      /* Augmented fourth: 5, 7, 10, 14, 20, 28 units, each step x sqrt(2).
         Heading skips two steps. Line heights are fixed lengths, so set
         them together with the size. */
      --font-size-xsm: calc(var(--unit) * 5);
      --line-height-xsm: calc(var(--unit) * 7);
      --font-size-sm: calc(var(--unit) * 7);
      --line-height-sm: calc(var(--unit) * 10);
      --font-size-body: calc(var(--unit) * 10);
      --line-height-body: calc(var(--unit) * 14);
      --font-size-heading: calc(var(--unit) * 28);
      --line-height-heading: calc(var(--unit) * 28);

      --font-weight-heading: 600;

      --slide-padding: calc(var(--unit) * 24);
      --slide-bleed: calc(var(--unit) * 10);
      /* Used by gap="sm" and gap="lg". gap="none" is 0, anything else
         gets --gap. */
      --gap: calc(var(--unit) * 8);
      --gap-sm: calc(var(--unit) * 4);
      --gap-lg: calc(var(--unit) * 20);
      --list-indent: calc(var(--unit) * 12);

      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    dk-page {
      /* The slide itself is painted with --background by dk-page. */
      background: var(--letterbox);
      color: var(--foreground);
      font: var(--font-size-body) / var(--line-height-body) var(--font-body);
    }

    /* Insets a single child, which fills the space inside. */
    dk-pad {
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      align-self: stretch;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      padding: var(--slide-padding);
    }

    /* 12x6 grid. Place children with grid-area. */
    dk-grid {
      display: grid;
      grid-template: repeat(6, minmax(0, 1fr)) / repeat(12, minmax(0, 1fr));
      align-items: center;
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;

      &[gap="sm"] {
        gap: var(--gap-sm);
      }

      &[gap="lg"] {
        gap: var(--gap-lg);
      }

      &[gap="none"] {
        gap: 0;
      }
    }

    /* Every child is an equal column. For 1/3 + 2/3, give one child
       grid-column: span 2; unlike 1fr 2fr, that lines up with dk-grid. */
    dk-columns {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;

      &[gap="sm"] {
        gap: var(--gap-sm);
      }

      &[gap="lg"] {
        gap: var(--gap-lg);
      }

      &[gap="none"] {
        gap: 0;
      }
    }

    dk-vstack {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;

      &[valign="start"] {
        justify-content: start;
      }

      &[valign="end"] {
        justify-content: end;
      }

      &[gap="sm"] {
        gap: var(--gap-sm);
      }

      &[gap="lg"] {
        gap: var(--gap-lg);
      }

      &[gap="none"] {
        gap: 0;
      }
    }

    dk-hstack {
      display: flex;
      align-items: center;
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;

      &[valign="start"] {
        align-items: start;
      }

      &[valign="end"] {
        align-items: end;
      }

      &[gap="sm"] {
        gap: var(--gap-sm);
      }

      &[gap="lg"] {
        gap: var(--gap-lg);
      }

      &[gap="none"] {
        gap: 0;
      }
    }

    /* Takes up the free space in a dk-vstack or dk-hstack. */
    dk-spacer {
      flex: 1;
    }

    /* The header and footer are as tall as the slide padding, with their
       content centered, so they sit in the middle of the margin. */
    dk-furniture {
      & > [slot="header"] {
        color: var(--muted-foreground);
        font-size: var(--font-size-xsm);
        line-height: var(--line-height-xsm);
        box-sizing: border-box;
        height: var(--slide-padding);
        padding: 0 var(--slide-bleed);
        align-content: center;
      }

      & > [slot="footer"] {
        color: var(--muted-foreground);
        font-size: var(--font-size-xsm);
        line-height: var(--line-height-xsm);
        box-sizing: border-box;
        height: var(--slide-padding);
        padding: 0 var(--slide-bleed);
        align-content: center;
      }
    }

    dk-nav {
      gap: var(--gap);

      &[gap="sm"] {
        gap: var(--gap-sm);
      }

      &[gap="lg"] {
        gap: var(--gap-lg);
      }

      &[gap="none"] {
        gap: 0;
      }
    }

    /* Wraps an img, picture or video. */
    dk-cover-image {
      display: block;
      align-self: stretch;
      min-width: 0;
      min-height: 0;
      overflow: hidden;

      & > :is(img, picture, video),
      & > picture > img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    dk-speaker-notes {
      display: none;
    }

    /* Typography */

    dk-deck h1 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-heading);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
      text-wrap: balance;
    }

    dk-deck h2 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-heading);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
      text-wrap: balance;
    }

    dk-deck h3 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-body);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-body);
      text-wrap: balance;
    }

    dk-deck h4 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-body);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-body);
      text-wrap: balance;
    }

    dk-deck p {
      margin: 0;
      text-wrap: pretty;
    }

    dk-deck ul {
      margin: 0;
      padding-inline-start: var(--list-indent);
    }

    dk-deck ol {
      margin: 0;
      padding-inline-start: var(--list-indent);
    }

    dk-deck li {
      text-wrap: pretty;
    }

    dk-deck dl {
      margin: 0;
    }

    dk-deck dd {
      margin: 0;
      text-wrap: pretty;
    }

    dk-deck figure {
      margin: 0;
    }

    dk-deck blockquote {
      margin: 0;
      text-wrap: pretty;
    }

    dk-deck small {
      color: var(--muted-foreground);
      font-size: var(--font-size-sm);
      line-height: var(--line-height-sm);
    }

    dk-deck a {
      color: var(--primary);
    }

    dk-deck code {
      font-family: var(--font-mono);
      /* Shorter than the text around it, so it never stretches the line. */
      line-height: calc(var(--unit) * 5);
    }

    dk-deck pre {
      margin: 0;
      padding: calc(var(--unit) * 8);
      border: 1px solid var(--border);
      background: var(--muted);
      font-family: var(--font-mono);
      font-size: var(--font-size-sm);
      line-height: var(--line-height-sm);
    }

    /* Utilities. Last, so they win over the element styles. */

    dk-deck .heading {
      font-family: var(--font-heading);
      font-size: var(--font-size-heading);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
      text-wrap: balance;
    }

    dk-deck .body {
      font-family: var(--font-body);
      font-size: var(--font-size-body);
      font-weight: normal;
      line-height: var(--line-height-body);
      text-wrap: pretty;
    }

    /* Size only, so these combine with .heading and .body. */
    dk-deck .sm {
      font-size: var(--font-size-sm);
      line-height: var(--line-height-sm);
    }

    dk-deck .xsm {
      font-size: var(--font-size-xsm);
      line-height: var(--line-height-xsm);
    }

    /* These set the tokens too, so headings inside a container follow. */
    dk-deck .sans {
      --font-body: var(--font-sans);
      --font-heading: var(--font-sans);
      font-family: var(--font-sans);
    }

    dk-deck .serif {
      --font-body: var(--font-serif);
      --font-heading: var(--font-serif);
      font-family: var(--font-serif);
    }

    /* Padding only, so the element keeps its own layout. */
    dk-deck .pad {
      box-sizing: border-box;
      padding: var(--slide-padding);
    }

    dk-deck .center {
      text-align: center;
    }

    dk-deck .right {
      text-align: right;
    }
  }
`;
