import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { BLUR, BRIGHT } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const ADD = `
vec4 effect(vec2 uv) {
  return min(texture(original, uv) + texture(source, uv) * intensity, 1.0);
}`;

/**
 * Makes bright areas glow. For use in <dk-post-fx>. Meant for dark slides: on a
 * light one the whole background glows, and washes out the text.
 */
export class DkFxBloom extends DkFx {
  /** How bright something must be to glow, from 0 to 1. */
  @property({ type: Number })
  accessor threshold = 0.6;

  @property({ type: Number })
  accessor intensity = 1;

  /** How far the glow reaches, in units. */
  @property({ type: Number })
  accessor size = 12;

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

customElements.define("dk-fx-bloom", DkFxBloom);
