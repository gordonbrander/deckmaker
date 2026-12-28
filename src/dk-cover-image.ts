import { LitElement, css, html } from "lit";

/** Wraps an img or video, and crops it to fill the box. */
export class DkCoverImage extends LitElement {
  static styles = css`
    :host {
      display: block;
      align-self: stretch;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
    }

    ::slotted(:is(img, video)) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define("dk-cover-image", DkCoverImage);
