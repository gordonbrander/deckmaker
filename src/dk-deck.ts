import { createContext, provide } from "@lit/context";
import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
import { formatRoute, navigateByKey, parseRoute } from "./route.ts";
import type { DkPage } from "./dk-page.ts";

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
 *
 * Press "o" for an overview: every page in a row that scrolls sideways.
 */
export class DkDeck extends LitElement {
  static styles = css`
    :host {
      display: block;

      /* Every variable the components and styles use. Override them on
         dk-deck, or on dk-page for one slide. Ones that others are built
         from, such as --unit, only carry through when set on dk-deck. */

      --unit: 4px;

      /* As in shadcn/ui: a bare name is a background, and -foreground is
         the text that goes on it. */
      --background: hsl(0 0% 0%);
      --foreground: hsl(0 0% 95%);
      --primary: hsl(222 90% 70%);
      --primary-foreground: hsl(0 0% 0%);
      /* currentColor resolves where these are used, so they follow the
         text color of each slide. */
      --muted: hsl(from currentColor h s l / 0.05);
      --muted-foreground: hsl(from currentColor h s l / 0.7);
      --border: hsl(from currentColor h s l / 0.2);
      --letterbox: hsl(0 0% 8%);

      --font-sans: system-ui, sans-serif;
      --font-serif: ui-serif, Georgia, serif;
      --font-body: var(--font-sans);
      --font-heading: var(--font-body);
      --font-mono: ui-monospace, monospace;

      /* Augmented fourth: 5, 7, 10, 14, 20, 28 units, each step x sqrt(2).
         Heading skips two steps. Line heights are fixed lengths, so set
         them together with the size. */
      --font-size-xsm: calc(var(--unit) * 5);
      --line-height-xsm: calc(var(--unit) * 7);
      --font-size-sm: calc(var(--unit) * 7);
      --line-height-sm: calc(var(--unit) * 10);
      --font-size-body: calc(var(--unit) * 10);
      --line-height-body: calc(var(--unit) * 14);
      --font-size-heading: calc(var(--unit) * 28);
      --line-height-heading: calc(var(--unit) * 28);

      --font-weight-heading: 600;

      --slide-padding: calc(var(--unit) * 24);
      --slide-bleed: calc(var(--unit) * 10);
      --gap: calc(var(--unit) * 8);
      /* For gap="sm" and gap="lg". */
      --gap-sm: calc(var(--unit) * 4);
      --gap-lg: calc(var(--unit) * 20);
      --list-indent: calc(var(--unit) * 12);

      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    @media screen {
      :host {
        position: fixed;
        inset: 0;
      }

      :host(:not([overview])) ::slotted(dk-page:not([page-active])) {
        display: none;
      }

      :host([overview]) {
        display: flex;
        align-items: center;
        justify-content: safe center;
        gap: var(--gap);
        padding: var(--gap);
        overflow-x: auto;
        background: var(--letterbox);
      }

      /* Pages scale to fit their box, so a small box is a thumbnail. */
      :host([overview]) ::slotted(dk-page) {
        flex: none;
        width: 25vw;
        height: auto;
        aspect-ratio: 16 / 9;
        /* Keeps black slides visible against the black background. */
        outline: 1px solid var(--border);
        cursor: pointer;
      }

      :host([overview]) ::slotted(dk-page[page-active]) {
        outline: var(--unit) solid var(--primary);
        outline-offset: var(--unit);
      }
    }

    @media print {
      ::slotted(dk-page:not(:last-child)) {
        break-after: page;
      }
    }
  `;

  @property({ type: Boolean, reflect: true })
  accessor overview = false;

  @provide({ context: deckContext })
  accessor #state: DeckState = { active: 0, count: 0 };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("hashchange", this.#sync);
    window.addEventListener("keydown", this.#onKeydown);
    // Capture, so a click on a thumbnail never reaches the links inside it.
    this.addEventListener("click", this.#onClick, true);
    this.#sync();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("hashchange", this.#sync);
    window.removeEventListener("keydown", this.#onKeydown);
    this.removeEventListener("click", this.#onClick, true);
  }

  updated() {
    this.#revealActive();
  }

  render() {
    return html`<slot @slotchange=${this.#sync}></slot>`;
  }

  get pages(): DkPage[] {
    return [...this.querySelectorAll<DkPage>(":scope > dk-page")];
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
    this.#revealActive();
  };

  #revealActive() {
    if (!this.overview) return;
    const active = this.pages.find((page) => page.pageActive);
    active?.scrollIntoView({ inline: "center", block: "nearest" });
  }

  #onClick = (event: MouseEvent) => {
    if (!this.overview) return;
    event.preventDefault();
    event.stopPropagation();
    const pages = this.pages;
    const index = pages.findIndex((page) => page.contains(event.target as Node));
    if (index === -1) return;
    location.hash = formatRoute(location.hash, index, pages.map((page) => page.id));
    // Read the hash now. The hashchange event comes after the overview has
    // closed, so the old slide could flash.
    this.#sync();
    this.overview = false;
    // The click may have focused a link, which would block the arrow keys.
    (document.activeElement as HTMLElement | null)?.blur();
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // composedPath sees through shadow roots; event.target does not.
    const target = event.composedPath()[0];
    if (target instanceof Element && target.closest(INTERACTIVE)) return;

    if (event.key === "o" || (event.key === "Enter" && this.overview)) {
      event.preventDefault();
      this.overview = !this.overview;
      return;
    }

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

customElements.define("dk-deck", DkDeck);
