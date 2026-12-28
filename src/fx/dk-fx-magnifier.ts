import { property, state } from "lit/decorators.js";
import { DkFx, pointerUv } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  float fromCenter = length((uv - center) * resolution / unit);
  float edge = 0.75 / unit;
  float lens = smoothstep(edge, -edge, fromCenter - size);
  float rim = smoothstep(edge, -edge, abs(fromCenter - size) - 0.5);
  vec4 color = mix(texture(source, uv), texture(source, center + (uv - center) / zoom), lens);
  return mix(color, vec4(foreground, 1.0), rim);
}`;

/** A lens that follows the pointer. For use in <dk-post-fx>. */
export class DkFxMagnifier extends DkFx {
  /** How much it enlarges. */
  @property({ type: Number })
  accessor zoom = 2;

  /** The radius of the lens, in units. */
  @property({ type: Number })
  accessor size = 40;

  @state()
  accessor #center: [number, number] | undefined;

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("pointermove", this.#onMove);
    document.documentElement.addEventListener("pointerleave", this.#onLeave);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("pointermove", this.#onMove);
    document.documentElement.removeEventListener("pointerleave", this.#onLeave);
  }

  get passes(): FxPass[] {
    const { zoom, size } = this;
    const center = this.#center;
    return center ? [{ shader: SHADER, uniforms: { zoom, size, center } }] : [];
  }

  #onMove = (event: PointerEvent) => {
    this.#center = pointerUv(this, event);
  };

  #onLeave = () => {
    this.#center = undefined;
  };
}

customElements.define("dk-fx-magnifier", DkFxMagnifier);
