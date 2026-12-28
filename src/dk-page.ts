import { createContext, provide } from "@lit/context";
import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

export type PageState = {
  /** 1-based position in the deck, or 0 outside of one. */
  number: number;
  id?: string;
};

export const pageContext = createContext<PageState>(Symbol("dk-page"));

/**
 * A fixed-size canvas, scaled to fit its parent and letterboxed.
 * Children overlap in source order.
 */
export class DkPage extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      print-color-adjust: exact;
      /* Around the slide. The slide itself is painted by .stage. */
      background: var(--letterbox);
      color: var(--foreground);
      font: var(--font-size-body) / var(--line-height-body) var(--font-body);
    }

    .stage {
      position: absolute;
      top: 50%;
      left: 50%;
      display: grid;
      grid-template: 100% / 100%;
      width: var(--_width);
      height: var(--_height);
      overflow: hidden;
      background: var(--background);
      transform: translate(-50%, -50%) scale(var(--_scale, 1));
    }

    ::slotted(*) {
      grid-area: 1 / 1;
    }

    @media print {
      :host {
        width: fit-content;
        height: fit-content;
      }

      .stage {
        position: static;
        transform: none;
      }
    }
  `;

  @property({ type: Number })
  accessor width = 1920;

  @property({ type: Number })
  accessor height = 1080;

  /** 1-based position in the deck. Set by <dk-deck>. */
  @property({ type: Number, attribute: "page-number", reflect: true })
  accessor pageNumber = 0;

  /** Whether this is the page being shown. Set by <dk-deck>. */
  @property({ type: Boolean, attribute: "page-active", reflect: true })
  accessor pageActive = false;

  @provide({ context: pageContext })
  accessor #state: PageState = { number: 0 };

  #resize = new ResizeObserver(() => this.#layout());

  connectedCallback() {
    super.connectedCallback();
    this.#resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#resize.disconnect();
  }

  willUpdate() {
    this.ariaCurrent = this.pageActive ? "page" : null;
    this.#state = { number: this.pageNumber, id: this.id || undefined };
  }

  render() {
    return html`<div class="stage"><slot></slot></div>`;
  }

  updated() {
    this.#layout();
  }

  #layout() {
    const stage = this.renderRoot.querySelector<HTMLElement>(".stage");
    if (!stage) return;
    const scale = Math.min(
      this.clientWidth / this.width,
      this.clientHeight / this.height,
    );
    stage.style.setProperty("--_width", `${this.width}px`);
    stage.style.setProperty("--_height", `${this.height}px`);
    stage.style.setProperty("--_scale", String(scale));
  }
}

customElements.define("dk-page", DkPage);
