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
  @layer slides {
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

      --letterbox-color: hsl(0 0% 0%);
      --background-color: hsl(0 0% 100%);
      --text-color: hsl(222 30% 12%);
      --theme-color: hsl(222 80% 48%);
      --on-theme-color: hsl(0 0% 100%);
      --surface-color: hsl(222 30% 95%);
      /* currentColor resolves where these are used, so they follow the
         text color of each slide. */
      --muted-color: hsl(from currentColor h s l / 0.7);
      --border-color: hsl(from currentColor h s l / 0.2);

      --sans-serif: system-ui, sans-serif;
      --serif: ui-serif, Georgia, serif;
      --font-body: var(--sans-serif);
      --font-heading: var(--font-body);
      --font-mono: ui-monospace, monospace;

      /* Augmented fourth: 5, 7, 10, 14, 20, 28 units, each step x sqrt(2).
         Heading skips two steps. Line heights are fixed lengths, so set
         them together with the size. */
      --font-size-x-small: calc(var(--unit) * 5);
      --line-height-x-small: calc(var(--unit) * 7);
      --font-size-small: calc(var(--unit) * 7);
      --line-height-small: calc(var(--unit) * 10);
      --font-size-body: calc(var(--unit) * 10);
      --line-height-body: calc(var(--unit) * 14);
      --font-size-heading: calc(var(--unit) * 28);
      --line-height-heading: calc(var(--unit) * 28);

      --heading-weight: 600;

      --slide-padding: calc(var(--unit) * 24);
      --slide-bleed: calc(var(--unit) * 6);
      /* Used by gap="sm" and gap="lg"; anything else gets --gap. */
      --gap: calc(var(--unit) * 8);
      --gap-sm: calc(var(--unit) * 4);
      --gap-lg: calc(var(--unit) * 20);
      --list-indent: calc(var(--unit) * 12);

      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    dk-page {
      /* The slide itself is painted with --background-color by dk-page. */
      background: var(--letterbox-color);
      color: var(--text-color);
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
    }

    dk-stack {
      display: flex;
      flex-direction: column;
      justify-content: center;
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
    }

    dk-sandwich {
      & > [slot="header"] {
        color: var(--muted-color);
        font-size: var(--font-size-x-small);
        line-height: var(--line-height-x-small);
        padding: var(--slide-bleed) var(--slide-bleed) 0;
      }

      & > [slot="footer"] {
        color: var(--muted-color);
        font-size: var(--font-size-x-small);
        line-height: var(--line-height-x-small);
        padding: 0 var(--slide-bleed) var(--slide-bleed);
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

    dk-page h1 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-heading);
      font-weight: var(--heading-weight);
      line-height: var(--line-height-heading);
      text-wrap: balance;
    }

    dk-page h2 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-heading);
      font-weight: var(--heading-weight);
      line-height: var(--line-height-heading);
      text-wrap: balance;
    }

    dk-page h3 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-body);
      font-weight: var(--heading-weight);
      line-height: var(--line-height-body);
      text-wrap: balance;
    }

    dk-page h4 {
      margin: 0;
      font-family: var(--font-heading);
      font-size: var(--font-size-body);
      font-weight: var(--heading-weight);
      line-height: var(--line-height-body);
      text-wrap: balance;
    }

    dk-page p {
      margin: 0;
      text-wrap: pretty;
    }

    dk-page ul {
      margin: 0;
      padding-inline-start: var(--list-indent);
    }

    dk-page ol {
      margin: 0;
      padding-inline-start: var(--list-indent);
    }

    dk-page li {
      text-wrap: pretty;
    }

    dk-page dl {
      margin: 0;
    }

    dk-page dd {
      margin: 0;
      text-wrap: pretty;
    }

    dk-page figure {
      margin: 0;
    }

    dk-page blockquote {
      margin: 0;
      text-wrap: pretty;
    }

    dk-page small {
      color: var(--muted-color);
      font-size: var(--font-size-small);
      line-height: var(--line-height-small);
    }

    dk-page a {
      color: var(--theme-color);
    }

    dk-page code {
      font-family: var(--font-mono);
      /* Shorter than the text around it, so it never stretches the line. */
      line-height: calc(var(--unit) * 5);
    }

    dk-page pre {
      margin: 0;
      padding: calc(var(--unit) * 8);
      border: 1px solid var(--border-color);
      background: var(--surface-color);
      font-family: var(--font-mono);
      font-size: var(--font-size-small);
      line-height: var(--line-height-small);
    }

    /* Utilities. Last, so they win over the element styles. */

    dk-page .heading {
      font-family: var(--font-heading);
      font-size: var(--font-size-heading);
      font-weight: var(--heading-weight);
      line-height: var(--line-height-heading);
      text-wrap: balance;
    }

    dk-page .body {
      font-family: var(--font-body);
      font-size: var(--font-size-body);
      font-weight: normal;
      line-height: var(--line-height-body);
      text-wrap: pretty;
    }

    /* Size only, so these combine with .heading and .body. */
    dk-page .sm {
      font-size: var(--font-size-small);
      line-height: var(--line-height-small);
    }

    dk-page .xsm {
      font-size: var(--font-size-x-small);
      line-height: var(--line-height-x-small);
    }

    /* These set the tokens too, so headings inside a container follow. */
    dk-page .sans-serif {
      --font-body: var(--sans-serif);
      --font-heading: var(--sans-serif);
      font-family: var(--sans-serif);
    }

    dk-page .serif {
      --font-body: var(--serif);
      --font-heading: var(--serif);
      font-family: var(--serif);
    }

    dk-page .center {
      text-align: center;
    }

    dk-page .right {
      text-align: right;
    }
  }
`;
