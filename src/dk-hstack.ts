import { LitElement, css, html } from "lit";

/** A row. Attributes: valign="start|center|end", gap="sm|normal|lg|none". */
export class DkHstack extends LitElement {
  static styles = css`
    :host {
      display: flex;
      align-items: center;
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }

    :host([valign="start"]) {
      align-items: start;
    }

    :host([valign="end"]) {
      align-items: end;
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

customElements.define("dk-hstack", DkHstack);
