import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  float amount = intensity * smoothstep(start, stop, distance(uv, vec2(0.5)));
  // Towards black rather than just darker, so it shows on empty areas too.
  return mix(texture(source, uv), vec4(0.0, 0.0, 0.0, 1.0), amount);
}`;

/** Darkens the corners. For use in <dk-post-fx>. */
export class DkFxVignette extends DkFx {
  /** How dark the corners get, from 0 to 1. */
  @property({ type: Number })
  accessor intensity = 0.5;

  /** Where it starts, from 0 at the center to 0.7 in the corners. */
  @property({ type: Number })
  accessor start = 0.3;

  /** Where it reaches full strength. */
  @property({ type: Number })
  accessor stop = 0.7;

  get passes(): FxPass[] {
    const { intensity, start, stop } = this;
    return [
      { shader: SHADER, uniforms: { intensity, start, stop } },
    ];
  }
}

customElements.define("dk-fx-vignette", DkFxVignette);
