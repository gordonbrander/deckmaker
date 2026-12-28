import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  float wave = sin((uv.x * count + time * speed) * 3.2832);
  return texture(source, uv + vec2(0.0, wave * height * unit / resolution.y));
}`;

/**
 * Ripples the slide up and down, like a flag. For use in <dk-post-fx>. Links
 * stay where they were without it.
 */
export class DkFxWave extends DkFx {
  /** How far it moves each way, in units. */
  @property({ type: Number })
  accessor height = 5;

  /** Waves across the slide. */
  @property({ type: Number })
  accessor count = 3;

  /** Waves per second. */
  @property({ type: Number })
  accessor speed = 0.8;

  get passes(): FxPass[] {
    const { height, count, speed } = this;
    return [
      { shader: SHADER, uniforms: { height, count, speed }, settle: Infinity },
    ];
  }
}

customElements.define("dk-fx-wave", DkFxWave);
