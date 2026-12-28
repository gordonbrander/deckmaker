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

/**
 * Styles for the plain HTML inside slides, and utility classes. Components
 * style themselves. Layered, so any unlayered author CSS wins.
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

    /* Elements */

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
