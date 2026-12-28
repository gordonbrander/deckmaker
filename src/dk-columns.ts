import { LitElement, css, html } from "lit";

/**
 * Every child is an equal column. For 1/3 + 2/3, give one child
 * `grid-column: span 2`; unlike `1fr 2fr`, that lines up with <dk-grid>.
 * Attributes: gap="sm|normal|lg|none".
 */
export class DkColumns extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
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
  `;

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define("dk-columns", DkColumns);
