import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { BLUR, BRIGHT } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const ADD = `
vec4 effect(vec2 uv) {
  vec4 glow = texture(source, uv) * vec4(1.0, 0.25, 0.08, 1.0);
  return min(texture(original, uv) + glow * intensity, 1.0);
}`;

/**
 * A warm glow around bright areas, as on old film. For use in <dk-post-fx>.
 * Like bloom, it's meant for dark slides.
 */
export class DkFxHalation extends DkFx {
  /** How bright something must be to glow, from 0 to 1. */
  @property({ type: Number })
  accessor threshold = 0.6;

  /** How strong the glow is. */
  @property({ type: Number })
  accessor intensity = 1;

  /** How far the glow reaches, in units. */
  @property({ type: Number })
  accessor size = 16;

  get passes(): FxPass[] {
    const { threshold, intensity, size } = this;
    return [
      { shader: BRIGHT, uniforms: { threshold } },
      { shader: BLUR, uniforms: { size, direction: [1, 0] } },
      { shader: BLUR, uniforms: { size, direction: [0, 1] } },
      { shader: ADD, uniforms: { intensity } },
    ];
  }
}

customElements.define("dk-fx-halation", DkFxHalation);
