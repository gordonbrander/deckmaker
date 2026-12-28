import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { RANDOM } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `${RANDOM}
vec4 effect(vec2 uv) {
  vec4 color = texture(source, uv);
  // New grain 24 times a second, like film.
  vec2 frame = vec2(101.0, 57.0) * mod(floor(time * 24.0), 1000.0);
  float grain = random(floor(uv * resolution / (size * unit)) + frame) - 0.5;
  return vec4(clamp(color.rgb + grain * intensity * color.a, 0.0, color.a), color.a);
}`;

/** Moving film grain. For use in <dk-post-fx>. */
export class DkFxGrain extends DkFx {
  /** How strong the grain is, from 0 to 1. */
  @property({ type: Number })
  accessor intensity = 0.2;

  /** The size of a grain, in units. */
  @property({ type: Number })
  accessor size = 0.5;

  get passes(): FxPass[] {
    const { intensity, size } = this;
    return [
      { shader: SHADER, uniforms: { intensity, size }, settle: Infinity },
    ];
  }
}

customElements.define("dk-fx-grain", DkFxGrain);
