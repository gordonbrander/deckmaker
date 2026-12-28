import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  // Slide heights, so the pattern isn't stretched.
  vec2 at = uv * vec2(resolution.x / resolution.y, 1.0);
  float t = time * speed;
  vec2 sway = vec2(
    sin(at.y * 11.0 + t * 1.3) + sin(at.y * 23.0 - t * 1.9 + at.x * 5.0) * 0.5,
    sin(at.x * 9.0 + t * 1.1) + sin(at.x * 19.0 + t * 1.7 + at.y * 7.0) * 0.5
  );
  vec4 color = texture(source, uv + sway * height * unit / resolution);

  // Bend a grid of lines until it looks like light on the sea floor.
  vec2 p = at * 7.0;
  for (float i = 1.0; i <= 3.0; i++) {
    p += 0.7 * sin(p.yx * 1.3 + vec2(t, -t * 0.8) + i * 2.0);
  }
  float lines = pow(1.0 - abs(sin(p.x) * cos(p.y)), 10.0);
  vec3 glow = vec3(0.45, 0.85, 1.0) * lines * light;
  return min(vec4(color.rgb + glow, color.a + lines * light), 1.0);
}`;

/**
 * Sways in both directions, under rippling light. For use in <dk-post-fx>.
 * Links stay where they were without it.
 */
export class DkFxUnderwater extends DkFx {
  /** How far things sway, in units. */
  @property({ type: Number })
  accessor height = 2;

  /** How bright the light is, from 0 to 1. */
  @property({ type: Number })
  accessor light = 0.25;

  /** How fast it all moves. 1 is calm. */
  @property({ type: Number })
  accessor speed = 1;

  get passes(): FxPass[] {
    const { height, light, speed } = this;
    return [
      { shader: SHADER, uniforms: { height, light, speed }, settle: Infinity },
    ];
  }
}

customElements.define("dk-fx-underwater", DkFxUnderwater);
