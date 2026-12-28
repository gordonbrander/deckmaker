import { LitElement, css, html } from "lit";

/** Insets a single child, which fills the space inside. */
export class DkPad extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      align-self: stretch;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      padding: var(--slide-padding);
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define("dk-pad", DkPad);
