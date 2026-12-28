import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { INK } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `${INK}
vec4 effect(vec2 uv) {
  vec3 color = texture(source, uv).rgb;

  // Rows of dots at 45 degrees, so the eye doesn't pick up the lines.
  vec2 at = mat2(0.7071, 0.7071, -0.7071, 0.7071) * uv * resolution / (size * unit);
  float fromDot = length(fract(at) - 0.5);
  float radius = 0.7071 * sqrt(inkAmount(color));
  float edge = 0.75 / (size * unit);
  float ink = smoothstep(edge, -edge, fromDot - radius);
  return vec4(mix(background, inkColor(color), ink), 1.0);
}`;

/**
 * Prints the slide in dots, like a newspaper. Solid text stays solid. For use
 * in <dk-post-fx>.
 */
export class DkFxHalftone extends DkFx {
  /** The distance between dots, in units. */
  @property({ type: Number })
  accessor size = 2;

  get passes(): FxPass[] {
    const { size } = this;
    return [
      { shader: SHADER, uniforms: { size } },
    ];
  }
}

customElements.define("dk-fx-halftone", DkFxHalftone);
