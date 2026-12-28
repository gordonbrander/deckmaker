import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  vec2 fromCenter = uv - 0.5;
  vec2 at = 0.5 + fromCenter * (1.0 + curve * dot(fromCenter, fromCenter));
  if (at != clamp(at, 0.0, 1.0)) return vec4(0.0, 0.0, 0.0, 1.0);

  // One line per unit.
  float line = 0.5 + 0.5 * sin(uv.y * resolution.y / unit * 6.2832);
  return mix(texture(source, at), vec4(0.0, 0.0, 0.0, 1.0), scanlines * line);
}`;

/** An old TV: a bulging screen with scanlines. For use in <dk-post-fx>. */
export class DkFxCrt extends DkFx {
  /** How much the screen bulges. Links stay where they were without it. */
  @property({ type: Number })
  accessor curve = 0.1;

  /** How dark the scanlines are, from 0 to 1. */
  @property({ type: Number })
  accessor scanlines = 0.3;

  get passes(): FxPass[] {
    const { curve, scanlines } = this;
    return [{ shader: SHADER, uniforms: { curve, scanlines } }];
  }
}

customElements.define("dk-fx-crt", DkFxCrt);
