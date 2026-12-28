import { LitElement, css, html } from "lit";

/** A row with start, center and end slots. The center is always centered. */
export class SlideNav extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      box-sizing: border-box;
      min-width: 0;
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

customElements.define("dk-nav", SlideNav);
