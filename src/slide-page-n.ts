import { consume } from "@lit/context";
import { LitElement } from "lit";
import { state } from "lit/decorators.js";
import { pageContext, type PageState } from "./slide-page.ts";

/** The 1-based number of the <dk-page> this is in. */
export class SlidePageN extends LitElement {
  @consume({ context: pageContext, subscribe: true })
  @state()
  accessor #page: PageState = { number: 0 };

  render() {
    return this.#page.number || "";
  }
}

customElements.define("dk-page-n", SlidePageN);
