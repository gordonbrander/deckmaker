import { LitElement, css } from "lit";

/** Notes that are never shown. */
export class DkSpeakerNotes extends LitElement {
  static styles = css`
    :host {
      display: none;
    }
  `;
}

customElements.define("dk-speaker-notes", DkSpeakerNotes);
