import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  // -1 to 1. Squared, so the middle of the slide stays clean.
  vec2 fromCenter = uv * 2.0 - 1.0;
  vec2 shift = fromCenter * length(fromCenter) * intensity * unit / resolution;
  vec4 red = texture(source, uv + shift);
  vec4 green = texture(source, uv);
  vec4 blue = texture(source, uv - shift);
  return vec4(red.r, green.g, blue.b, max(green.a, max(red.a, blue.a)));
}`;

/**
 * Splits colors towards the edges of the screen, like a cheap lens. For use in
 * <dk-post-fx>.
 */
export class DkFxFringe extends DkFx {
  /** How far red and blue drift apart at the edges, in units. */
  @property({ type: Number })
  accessor intensity = 1;

  get passes(): FxPass[] {
    const { intensity } = this;
    return [{ shader: SHADER, uniforms: { intensity } }];
  }
}

customElements.define("dk-fx-fringe", DkFxFringe);
