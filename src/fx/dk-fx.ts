import { consume } from "@lit/context";
import { LitElement, css } from "lit";
import { fxContext, type FxChain } from "./dk-post-fx.ts";
import type { FxPass } from "./run-passes.ts";

/**
 * Saves some typing when writing an effect: extend it, declare properties and
 * return `passes`. Any element can be an effect without it, by calling `set`
 * and `delete` on `fxContext`.
 */
export abstract class DkFx extends LitElement {
  static styles = css`
    :host {
      display: none;
    }
  `;

  @consume({ context: fxContext })
  accessor #chain: FxChain | undefined;

  /** Read again whenever a property changes. */
  abstract get passes(): FxPass[];

  updated() {
    this.#chain?.set(this, this.passes);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#chain?.delete(this);
  }
}

/** Where the pointer is on the effect's slide, as a `uv`, if it's over it. */
export const pointerUv = (
  effect: Element,
  event: PointerEvent,
): [number, number] | undefined => {
  const box = effect.closest("dk-post-fx")?.getBoundingClientRect();
  if (!box?.width || !box.height) return;
  const x = (event.clientX - box.left) / box.width;
  const y = 1 - (event.clientY - box.top) / box.height;
  return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? [x, y] : undefined;
};
