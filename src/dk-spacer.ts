import { LitElement, css } from "lit";

/** Takes up the free space in a <dk-vstack> or <dk-hstack>. */
export class DkSpacer extends LitElement {
  static styles = css`
    :host {
      flex: 1;
    }
  `;
}

customElements.define("dk-spacer", DkSpacer);
