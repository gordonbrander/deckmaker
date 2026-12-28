import { createContext, provide } from "@lit/context";
import { LitElement, css, html } from "lit";
import { formatRoute, navigateByKey, parseRoute } from "./route.ts";
import type { SlidePage } from "./slide-page.ts";

const INTERACTIVE =
  "a[href], button, input, select, textarea, summary, audio, video, [contenteditable]";

export type DeckState = {
  /** 1-based number of the page being shown. */
  active: number;
  count: number;
};

export const deckContext = createContext<DeckState>(Symbol("dk-deck"));

/**
 * Shows one child <dk-page> at a time by marking it `page-active`.
 * The URL hash is the only navigation state.
 */
export class SlideDeck extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    @media screen {
      :host {
        position: fixed;
        inset: 0;
      }

      ::slotted(dk-page:not([page-active])) {
        display: none;
      }
    }

    @media print {
      ::slotted(dk-page:not(:last-child)) {
        break-after: page;
      }
    }
  `;

  @provide({ context: deckContext })
  accessor #state: DeckState = { active: 0, count: 0 };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("hashchange", this.#sync);
    window.addEventListener("keydown", this.#onKeydown);
    this.#sync();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("hashchange", this.#sync);
    window.removeEventListener("keydown", this.#onKeydown);
  }

  render() {
    return html`<slot @slotchange=${this.#sync}></slot>`;
  }

  get pages(): SlidePage[] {
    return [...this.querySelectorAll<SlidePage>(":scope > dk-page")];
  }

  // Runs on connect, and when the hash or the pages change.
  #sync = () => {
    const pages = this.pages;
    const active = parseRoute(location.hash, pages.map((page) => page.id));
    pages.forEach((page, i) => {
      page.pageNumber = i + 1;
      page.pageActive = i === active;
    });
    this.#state = { active: active + 1, count: pages.length };
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // composedPath sees through shadow roots; event.target does not.
    const target = event.composedPath()[0];
    if (target instanceof Element && target.closest(INTERACTIVE)) return;

    const ids = this.pages.map((page) => page.id);
    if (ids.length === 0) return;
    const current = parseRoute(location.hash, ids);
    const next = navigateByKey(event.key, current, ids.length);
    if (next === undefined) return;

    event.preventDefault();
    // Replace, so Back undoes link jumps rather than every key press.
    if (next !== current) location.replace(formatRoute(location.hash, next, ids));
  };
}

customElements.define("dk-deck", SlideDeck);
