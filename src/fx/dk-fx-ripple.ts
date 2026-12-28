import { property, state } from "lit/decorators.js";
import { DkFx, pointerUv } from "./dk-fx.ts";
import type { FxPass } from "./run-passes.ts";

const SHADER = `
vec4 effect(vec2 uv) {
  float age = time - start;
  vec2 fromCenter = (uv - center) * resolution / unit;
  float distance = length(fromCenter);

  // A few rings around a front that moves outwards, fading as it goes.
  float fromFront = distance - age * speed;
  float rings = sin(fromFront * 0.3) * exp(-fromFront * fromFront / 900.0);
  rings *= max(1.0 - age / duration, 0.0);

  vec2 outwards = fromCenter / max(distance, 0.001);
  vec4 color = texture(source, uv + outwards * rings * height * unit / resolution);
  // Catch some light, so rings show on an empty background too.
  return mix(color, vec4(foreground, 1.0), max(rings, 0.0) * 0.2);
}`;

type Drop = { center: [number, number]; start: number };

/** Click to send out rings, like a drop in water. For use in <dk-post-fx>. */
export class DkFxRipple extends DkFx {
  /** How far things move as a ring passes, in units. */
  @property({ type: Number })
  accessor height = 5;

  /** How fast rings spread, in units per second. A slide is 480 units wide. */
  @property({ type: Number })
  accessor speed = 200;

  /** How long rings last, in seconds. */
  @property({ type: Number })
  accessor duration = 2;

  @state()
  accessor #drops: Drop[] = [];

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("pointerdown", this.#onDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("pointerdown", this.#onDown);
  }

  /** One pass per drop, so they can overlap. */
  get passes(): FxPass[] {
    const { height, speed, duration } = this;
    return this.#drops.map(({ center, start }) => ({
      shader: SHADER,
      uniforms: { height, speed, duration, center, start },
      settle: duration * 1000,
    }));
  }

  #onDown = (event: PointerEvent) => {
    const center = pointerUv(this, event);
    if (!center) return;
    const start = performance.now() / 1000;
    const live = this.#drops.filter((drop) => start - drop.start < this.duration);
    this.#drops = [...live, { center, start }];
  };
}

customElements.define("dk-fx-ripple", DkFxRipple);
