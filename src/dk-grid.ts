import { LitElement, css, html } from "lit";

/** A 12x6 grid. Place children with grid-area. Attributes: gap="sm|normal|lg|none". */
export class DkGrid extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template: repeat(6, minmax(0, 1fr)) / repeat(12, minmax(0, 1fr));
      align-items: center;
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

customElements.define("dk-grid", DkGrid);
