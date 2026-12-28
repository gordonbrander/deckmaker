import { LitElement, css, html } from "lit";

/** A vertical stack. Attributes: valign="start|center|end", gap="sm|normal|lg|none". */
export class DkVstack extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-self: stretch;
      gap: var(--gap);
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }

    :host([valign="start"]) {
      justify-content: start;
    }

    :host([valign="end"]) {
      justify-content: end;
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

customElements.define("dk-vstack", DkVstack);
