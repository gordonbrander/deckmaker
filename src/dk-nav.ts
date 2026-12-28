import { LitElement, css, html } from "lit";

/**
 * A row with start, center and end slots. The center is always centered.
 * Attributes: gap="sm|normal|lg|none".
 */
export class DkNav extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
    }

    :host([gap="sm"]) {
      gap: var(--gap-sm);
    }

    :host([gap="lg"]) {
      gap: var(--gap-lg);
    }

    :host([gap="none"]) {
      gap: 0;
    }

    slot {
      display: block;
    }

    slot[name="center"] {
      text-align: center;
    }

    slot[name="end"] {
      text-align: end;
    }
  `;

  render() {
    return html`
      <slot name="start"></slot>
      <slot name="center"></slot>
      <slot name="end"></slot>
    `;
  }
}

customElements.define("dk-nav", DkNav);
