import { LitElement, css, html } from "lit";

const TRAIL_MS = 300;
/** Pixels between trail points. */
const STEP = 4;
/** Points averaged on each side. Higher is smoother, but shrinks small circles. */
const SMOOTH = 12;

type Point = { x: number; y: number; time: number };

/**
 * Average each point with its neighbours. Points are evenly spaced, so slow,
 * shaky stretches get as much smoothing as fast ones. The span narrows towards
 * the last point, so the trail still ends at the dot.
 */
const smooth = (points: Point[]): Point[] =>
  points.map(({ time }, i) => {
    const span = Math.min(SMOOTH, points.length - 1 - i);
    const near = points.slice(Math.max(0, i - span), i + span + 1);
    return {
      x: near.reduce((sum, point) => sum + point.x, 0) / near.length,
      y: near.reduce((sum, point) => sum + point.y, 0) / near.length,
      time,
    };
  });

/**
 * A dot that follows the pointer, with a trail that thins out towards its end.
 * Drawn by <dk-deck> while its `laser` attribute is set. Clicks pass through.
 */
export class DkLaser extends LitElement {
  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      /* The canvas can't use CSS values itself, so #draw reads these. */
      stroke: color-mix(in srgb, var(--laser), white 40%);
      stroke-width: calc(var(--unit) * 3);
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
      /* On the whole canvas, so strokes that overlap don't show. */
      opacity: 0.9;
      /* A pale line in a saturated glow looks brighter than either alone. */
      filter: drop-shadow(0 0 var(--unit) var(--laser))
        drop-shadow(0 0 calc(var(--unit) * 3) var(--laser));
    }

    @media print {
      :host {
        display: none;
      }
    }
  `;

  /** Where the pointer is, if it's in the window. */
  #dot?: Point;
  /** Where it has been: a point every STEP pixels, oldest first. */
  #trail: Point[] = [];
  #frame = 0;

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("pointermove", this.#onMove);
    document.documentElement.addEventListener("pointerleave", this.#onLeave);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("pointermove", this.#onMove);
    document.documentElement.removeEventListener("pointerleave", this.#onLeave);
    cancelAnimationFrame(this.#frame);
  }

  render() {
    return html`<canvas></canvas>`;
  }

  #onMove = (event: PointerEvent) => {
    const dot = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    const last = this.#trail.at(-1);
    if (last) {
      const distance = Math.hypot(dot.x - last.x, dot.y - last.y);
      for (let d = STEP; d <= distance; d += STEP) {
        this.#trail.push({
          x: last.x + ((dot.x - last.x) * d) / distance,
          y: last.y + ((dot.y - last.y) * d) / distance,
          time: dot.time,
        });
      }
    } else {
      this.#trail.push(dot);
    }
    this.#dot = dot;
    this.#requestDraw();
  };

  #onLeave = () => {
    this.#dot = undefined;
    this.#trail = [];
    this.#requestDraw();
  };

  #requestDraw() {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(this.#draw);
  }

  #draw = (now: number) => {
    const dot = this.#dot;
    const trail = this.#trail;
    while (trail.length && now - trail[0].time >= TRAIL_MS) trail.shift();

    const canvas = this.renderRoot.querySelector("canvas")!;
    // Setting the size also clears the canvas.
    canvas.width = canvas.clientWidth * devicePixelRatio;
    canvas.height = canvas.clientHeight * devicePixelRatio;
    if (!dot) return;

    const { stroke, strokeWidth } = getComputedStyle(this);
    const size = parseFloat(strokeWidth);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    ctx.strokeStyle = stroke;
    ctx.lineCap = "round";

    // Two passes, since one still leaves faint corners.
    const path = smooth(smooth([...trail, dot]));
    for (let i = 1; i < path.length; i++) {
      // Thins by length, not age, so a pause doesn't show as a sudden step.
      ctx.lineWidth = (size * i) / path.length;
      ctx.beginPath();
      ctx.moveTo(path[i - 1].x, path[i - 1].y);
      ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();
    }

    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, size / 2, 0, 2 * Math.PI);
    ctx.fill();

    if (trail.length) this.#requestDraw();
  };
}

customElements.define("dk-laser", DkLaser);
