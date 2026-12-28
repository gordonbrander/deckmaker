import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { AVERAGE } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `${AVERAGE}
const float PATTERN[16] = float[16](
   0.0,  8.0,  2.0, 10.0,
  12.0,  4.0, 14.0,  6.0,
   3.0, 11.0,  1.0,  9.0,
  15.0,  7.0, 13.0,  5.0
);
float luma(vec3 color) { return dot(color, vec3(0.2126, 0.7152, 0.0722)); }
vec4 effect(vec2 uv) {
  vec2 pixels = resolution / (size * unit);
  ivec2 at = ivec2(uv * pixels);
  vec3 color = average((vec2(at) + 0.5) / pixels, 1.0 / pixels).rgb;

  // 0 at the background's brightness, 1 at the foreground's.
  float range = luma(foreground) - luma(background);
  float level = clamp((luma(color) - luma(background)) / range, 0.0, 1.0);
  float limit = (PATTERN[(at.y % 4) * 4 + at.x % 4] + 0.5) / 16.0;
  float shade = floor(level * 2.0 + limit);
  return vec4(shade < 0.5 ? background : shade < 1.5 ? primary : foreground, 1.0);
}`;

/**
 * Redraws the slide in three colors, --background, --primary and --foreground,
 * with a checkered pattern in between. For use in <dk-post-fx>.
 */
export class DkFxDither extends DkFx {
  /** The size of a pixel, in units. */
  @property({ type: Number })
  accessor size = 1;

  get passes(): FxPass[] {
    const { size } = this;
    return [
      { shader: SHADER, uniforms: { size } },
    ];
  }
}

customElements.define("dk-fx-dither", DkFxDither);
