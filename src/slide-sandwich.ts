import { LitElement, css, html } from "lit";

/** A body that fills the whole space, with a header and footer laid over it. */
export class SlideSandwich extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      align-self: stretch;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      isolation: isolate;
    }

    ::slotted(*) {
      grid-area: 1 / 1;
    }

    ::slotted([slot="header"]) {
      align-self: start;
      z-index: 1;
    }

    ::slotted([slot="footer"]) {
      align-self: end;
      z-index: 1;
    }
  `;

  render() {
    return html`
      <slot name="header"></slot>
      <slot></slot>
      <slot name="footer"></slot>
    `;
  }
}

customElements.define("dk-sandwich", SlideSandwich);
