import { LitElement, css, html } from "lit";

/**
 * A body that fills the whole space, with a header and footer laid over it.
 * They are as tall as the slide padding, with their content centered, so they
 * sit in the middle of the margin.
 */
export class DkFurniture extends LitElement {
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
      box-sizing: border-box;
      height: var(--slide-padding);
      padding: 0 var(--slide-bleed);
      align-content: center;
      color: var(--muted-foreground);
      font-size: var(--font-size-xsm);
      line-height: var(--line-height-xsm);
    }

    ::slotted([slot="footer"]) {
      align-self: end;
      z-index: 1;
      box-sizing: border-box;
      height: var(--slide-padding);
      padding: 0 var(--slide-bleed);
      align-content: center;
      color: var(--muted-foreground);
      font-size: var(--font-size-xsm);
      line-height: var(--line-height-xsm);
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

customElements.define("dk-furniture", DkFurniture);
