import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { AVERAGE } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `${AVERAGE}
vec4 effect(vec2 uv) {
  vec2 pixels = resolution / (size * unit);
  return average((floor(uv * pixels) + 0.5) / pixels, 1.0 / pixels);
}`;

/** Big square pixels. For use in <dk-post-fx>. */
export class DkFxPixelate extends DkFx {
  /** The size of a pixel, in units. */
  @property({ type: Number })
  accessor size = 3;

  get passes(): FxPass[] {
    const { size } = this;
    return [
      { shader: SHADER, uniforms: { size } },
    ];
  }
}

customElements.define("dk-fx-pixelate", DkFxPixelate);
