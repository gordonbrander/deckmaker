import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const TRAIL = `
vec4 effect(vec2 uv) {
  vec4 before = texture(previous, uv);
  vec4 change = texture(source, uv) - before;
  float amount = 1.0 - exp(-4.0 * delta / max(duration, 1.0));
  // At least one color step, or rounding would leave a faint trail for good.
  vec4 move = max(abs(change) * amount, 1.0 / 255.0);
  return before + sign(change) * min(move, abs(change));
}`;

// The trail alone would leave fast things barely visible.
const MIX = `
vec4 effect(vec2 uv) {
  return mix(texture(original, uv), texture(source, uv), intensity);
}`;

/** Moving things leave a fading trail. For use in <dk-post-fx>. */
export class DkFxMotionBlur extends DkFx {
  /** How long the trail takes to fade, in milliseconds. */
  @property({ type: Number })
  accessor duration = 300;

  /** How strong the trail is, from 0 to 1. At 1, fast things turn faint. */
  @property({ type: Number })
  accessor intensity = 0.5;

  get passes(): FxPass[] {
    const { duration, intensity } = this;
    return [
      // The last few color steps take a little longer.
      { shader: TRAIL, uniforms: { duration }, settle: duration + 100 },
      { shader: MIX, uniforms: { intensity } },
    ];
  }
}

customElements.define("dk-fx-motion-blur", DkFxMotionBlur);
