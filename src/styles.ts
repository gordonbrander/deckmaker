import { css, type CSSResult } from "lit";

/** Adopt a stylesheet into a document or shadow root, once. */
export const adoptStyles = (
  styles: CSSResult | CSSStyleSheet,
  host: DocumentOrShadowRoot = document,
): void => {
  const sheet = styles instanceof CSSStyleSheet ? styles : styles.styleSheet!;
  if (host.adoptedStyleSheets.includes(sheet)) return;
  host.adoptedStyleSheets = [...host.adoptedStyleSheets, sheet];
};

/**
 * Every design token, plus styles for the plain HTML inside slides and utility
 * classes. Components style themselves, but take their values from the tokens.
 * Layered, so any unlayered author CSS wins.
 */
export const styles = css`
  @layer deck {
    @page {
      size: 1920px 1080px;
      margin: 0;
    }

    body:has(> dk-deck) {
      margin: 0;
    }

    dk-deck {
      /* Tokens */

      /* Every variable the components and styles use. Override them on
         dk-deck, or on dk-page for one slide. Ones that others are built
         from, such as --unit, only carry through when set on dk-deck. */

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
      --letterbox: hsl(0 0% 0%);
      --laser: var(--primary);
      --selection: hsl(from var(--primary) h s l / 0.4);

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
      --gap: calc(var(--unit) * 8);
      /* For gap="sm" and gap="lg". */
      --gap-sm: calc(var(--unit) * 4);
      --gap-lg: calc(var(--unit) * 20);
      --list-indent: calc(var(--unit) * 12);

      /* Each step doubles. */
      --radius-sm: calc(var(--unit) * 2);
      --radius: calc(var(--unit) * 4);
      --radius-lg: calc(var(--unit) * 8);
      --radius-xl: calc(var(--unit) * 16);

      /* Elements */

      ::selection {
        background: var(--selection);
      }

      h1 {
        margin: 0;
        font-family: var(--font-heading);
        font-size: var(--font-size-heading);
        font-weight: var(--font-weight-heading);
        line-height: var(--line-height-heading);
        text-wrap: balance;
      }

      h2 {
        margin: 0;
        font-family: var(--font-heading);
        font-size: var(--font-size-heading);
        font-weight: var(--font-weight-heading);
        line-height: var(--line-height-heading);
        text-wrap: balance;
      }

      h3 {
        margin: 0;
        font-family: var(--font-heading);
        font-size: var(--font-size-body);
        font-weight: var(--font-weight-heading);
        line-height: var(--line-height-body);
        text-wrap: balance;
      }

      h4 {
        margin: 0;
        font-family: var(--font-heading);
        font-size: var(--font-size-body);
        font-weight: var(--font-weight-heading);
        line-height: var(--line-height-body);
        text-wrap: balance;
      }

      p {
        margin: 0;
        text-wrap: pretty;
      }

      ul {
        margin: 0;
        padding-inline-start: var(--list-indent);
      }

      ol {
        margin: 0;
        padding-inline-start: var(--list-indent);
      }

      li {
        text-wrap: pretty;
      }

      dl {
        margin: 0;
      }

      dd {
        margin: 0;
        text-wrap: pretty;
      }

      figure {
        margin: 0;
      }

      blockquote {
        margin: 0;
        text-wrap: pretty;
      }

      small {
        color: var(--muted-foreground);
        font-size: var(--font-size-sm);
        line-height: var(--line-height-sm);
      }

      a {
        color: var(--primary);
      }

      code {
        font-family: var(--font-mono);
        /* Shorter than the text around it, so it never stretches the line. */
        line-height: calc(var(--unit) * 5);
      }

      pre {
        margin: 0;
        padding: calc(var(--unit) * 8);
        border: 1px solid var(--border);
        background: var(--muted);
        font-family: var(--font-mono);
        font-size: var(--font-size-sm);
        line-height: var(--line-height-sm);
      }

      /* Utilities. Last, so they win over the element styles. */

      .heading {
        font-family: var(--font-heading);
        font-size: var(--font-size-heading);
        font-weight: var(--font-weight-heading);
        line-height: var(--line-height-heading);
        text-wrap: balance;
      }

      .body {
        font-family: var(--font-body);
        font-size: var(--font-size-body);
        font-weight: normal;
        line-height: var(--line-height-body);
        text-wrap: pretty;
      }

      /* Size only, so these combine with .heading and .body. */
      .sm {
        font-size: var(--font-size-sm);
        line-height: var(--line-height-sm);
      }

      .xsm {
        font-size: var(--font-size-xsm);
        line-height: var(--line-height-xsm);
      }

      /* These set the tokens too, so headings inside a container follow. */
      .sans {
        --font-body: var(--font-sans);
        --font-heading: var(--font-sans);
        font-family: var(--font-sans);
      }

      .serif {
        --font-body: var(--font-serif);
        --font-heading: var(--font-serif);
        font-family: var(--font-serif);
      }

      /* Padding only, so the element keeps its own layout. */
      .pad {
        box-sizing: border-box;
        padding: var(--slide-padding);
      }

      .rounded-sm {
        border-radius: var(--radius-sm);
        overflow: hidden;
      }

      .rounded {
        border-radius: var(--radius);
        overflow: hidden;
      }

      .rounded-lg {
        border-radius: var(--radius-lg);
        overflow: hidden;
      }

      .rounded-xl {
        border-radius: var(--radius-xl);
        overflow: hidden;
      }

      .center {
        text-align: center;
      }

      .right {
        text-align: right;
      }
    }
  }
`;
