import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { RANDOM } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `${RANDOM}
float luma(vec3 color) { return dot(color, vec3(0.299, 0.587, 0.114)); }
vec4 effect(vec2 uv) {
  vec2 units = resolution / unit;
  float line = floor(uv.y * units.y);
  float frame = mod(floor(time * 24.0), 1000.0);

  // The band rolls down the screen, once every eight seconds.
  float fromBand = fract(uv.y + time / 8.0);
  float band = smoothstep(0.0, 0.03, fromBand) * smoothstep(0.12, 0.05, fromBand);

  float shift = 0.6 * sin(uv.y * 9.0 + time * 2.0);
  shift += 0.6 * (random(vec2(line, frame)) - 0.5);
  shift += 16.0 * band * (random(vec2(line, frame + 2000.0)) - 0.3);
  vec2 at = uv + vec2(shift * wobble / units.x, 0.0);

  // Tape keeps the brightness sharp, but smears the color to the right.
  vec4 color = texture(source, at);
  vec3 smeared = vec3(0.0);
  for (float i = 0.0; i < 8.0; i++) {
    smeared += texture(source, at - vec2(i * smear / 8.0 / units.x, 0.0)).rgb / 8.0;
  }
  vec3 result = smeared + luma(color.rgb) - luma(smeared);

  // Fine static, a little wider than tall. Mostly dim, with a few bright specks.
  vec2 speck = floor(uv * units / vec2(0.75, 0.4)) + vec2(frame * 131.0, 0.0);
  float specks = pow(random(speck), 5.0);
  result += band * noise * specks;
  return vec4(clamp(result, 0.0, 1.0), max(color.a, band * noise * specks));
}`;

/**
 * A worn video tape: wobbling lines, smeared color and a band of static that
 * rolls through. For use in <dk-post-fx>.
 */
export class DkFxVhs extends DkFx {
  /** How much lines shake sideways, in units. */
  @property({ type: Number })
  accessor wobble = 1;

  /** How far color smears, in units. */
  @property({ type: Number })
  accessor smear = 6;

  /** How bright the static is, from 0 to 1. */
  @property({ type: Number })
  accessor noise = 0.6;

  get passes(): FxPass[] {
    const { wobble, smear, noise } = this;
    return [
      { shader: SHADER, uniforms: { wobble, smear, noise }, settle: Infinity },
    ];
  }
}

customElements.define("dk-fx-vhs", DkFxVhs);
