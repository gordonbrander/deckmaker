import { property } from "lit/decorators.js";
import { DkFx } from "./dk-fx.ts";
import { AVERAGE, INK } from "./glsl.ts";
import type { FxPass } from "./run-passes.ts";

/** 5x5 characters, from least to most ink. */
const CHARACTERS = [
  "..... ..... ..... ..... .....",
  "..... ..... ..... ..... ..#..",
  "..... ..#.. ..... ..#.. .....",
  "..... ..... .###. ..... .....",
  "..... ..#.. .###. ..#.. .....",
  "..... .###. ..... .###. .....",
  "#...# .#.#. ..#.. .#.#. #...#",
  ".###. #...# #...# #...# .###.",
  ".###. #...# .###. #...# .###.",
  ".#.#. ##### .#.#. ##### .#.#.",
  ".###. #.### #.### #.... .###.",
];

/** Each character as a number, one bit per dot. */
const BITS = CHARACTERS.map((rows) =>
  parseInt(rows.replaceAll(" ", "").replaceAll(".", "0").replaceAll("#", "1"), 2),
);

const SHADER = `${AVERAGE}${INK}
const int BITS[${BITS.length}] = int[](${BITS.join(", ")});
vec4 effect(vec2 uv) {
  vec2 cells = resolution / (size * unit);
  vec2 cell = floor(uv * cells);
  vec3 color = average((cell + 0.5) / cells, 1.0 / cells).rgb;
  int bits = BITS[int(inkAmount(color) * ${BITS.length - 1}.0 + 0.5)];

  // Six dots per cell, so there's a gap of one between characters.
  ivec2 dot = ivec2(fract(uv * cells) * 6.0);
  bool on = dot.x < 5 && dot.y < 5 && ((bits >> (dot.y * 5 + 4 - dot.x)) & 1) == 1;
  return vec4(on ? inkColor(color) : background, 1.0);
}`;

/** Redraws the slide in text characters. For use in <dk-post-fx>. */
export class DkFxAscii extends DkFx {
  /** The size of a character, in units. */
  @property({ type: Number })
  accessor size = 2;

  get passes(): FxPass[] {
    const { size } = this;
    return [
      { shader: SHADER, uniforms: { size } },
    ];
  }
}

customElements.define("dk-fx-ascii", DkFxAscii);
