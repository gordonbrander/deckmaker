import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { RANDOM } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `${RANDOM}
vec4 effect(vec2 uv) {
  if (mod(time, interval) > duration) return texture(source, uv);

  // A new set of strips 15 times a second.
  float frame = mod(floor(time * 15.0), 10000.0);
  float strips = 6.0 + 30.0 * random(vec2(frame, 1.0));
  vec2 strip = vec2(floor(uv.y * strips), frame);
  float jump = random(strip) < 0.3 ? random(strip + 500.0) * 2.0 - 1.0 : 0.0;
  float split = random(vec2(frame, 2.0)) * 0.2;

  vec2 unitUv = vec2(distance * unit / resolution.x, 0.0);
  vec2 at = uv + jump * unitUv;
  vec4 red = texture(source, at + split * unitUv);
  vec4 green = texture(source, at);
  vec4 blue = texture(source, at - split * unitUv);
  return vec4(red.r, green.g, blue.b, max(green.a, max(red.a, blue.a)));
}`;

/**
 * Now and then, strips of the slide jump sideways and its colors split. For
 * use in <dk-post-fx>.
 */
export class DkFxGlitch extends DkFx {
  /** Seconds from the start of one burst to the next. */
  @property({ type: Number })
  accessor interval = 3;

  /** How long a burst lasts, in seconds. */
  @property({ type: Number })
  accessor duration = 0.4;

  /** How far strips can jump, in units. */
  @property({ type: Number })
  accessor distance = 20;

  get passes(): FxPass[] {
    const { interval, duration, distance } = this;
    return [
      { shader: SHADER, uniforms: { interval, duration, distance }, settle: Infinity },
    ];
  }
}

customElements.define("dk-fx-glitch", DkFxGlitch);
