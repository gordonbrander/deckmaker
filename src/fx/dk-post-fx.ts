import { createContext, provide } from "@lit/context";
import { LitElement, css, html } from "lit";
import { state } from "lit/decorators.js";
import { runPasses, type FxPass, type Uniforms } from "./run-passes.ts";

// HTML-in-Canvas, which TypeScript doesn't know about yet.
// https://github.com/WICG/html-in-canvas
declare global {
  interface HTMLCanvasElement {
    requestPaint(): void;
  }
  interface CanvasPaintEvent extends Event {
    readonly changedElements: readonly Element[];
  }
  interface CanvasRenderingContext2D {
    drawElementImage(
      element: Element,
      x: number,
      y: number,
      width: number,
      height: number,
    ): void;
  }
}

const supported = "requestPaint" in HTMLCanvasElement.prototype;

export type FxChain = {
  /** Add an effect, or replace its passes. */
  set: (effect: Element, passes: FxPass[]) => void;
  delete: (effect: Element) => void;
};

/** Undefined outside of a <dk-post-fx>. */
export const fxContext = createContext<FxChain | undefined>(
  Symbol("dk-post-fx"),
);

const inPageOrder = (a: Element, b: Element): number =>
  a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

const pixel = new OffscreenCanvas(1, 1).getContext("2d", {
  willReadFrequently: true,
})!;

/** Any CSS color as red, green and blue from 0 to 1. */
const toRgb = (color: string): number[] => {
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  return [...pixel.getImageData(0, 0, 1, 1).data.slice(0, 3)].map(
    (value) => value / 255,
  );
};

/**
 * Draws its content through the effects inside it, first to last. The content
 * stays live HTML. Shows it as is when printing, and in browsers without
 * HTML-in-Canvas.
 */
export class DkPostFx extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template: 100% / 100%;
      width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
      /* Shaders can't use CSS values, so #tokens reads these. They do
         nothing here, and aren't inherited by the content. */
      column-gap: var(--unit);
      column-rule-color: var(--background);
      outline-color: var(--foreground);
      text-decoration-color: var(--primary);
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    .content {
      display: grid;
      grid-template: 100% / 100%;
      width: 100%;
      height: 100%;
      /* Effects can only use what's in here, not what's behind it. To let
         that show through, set --background: transparent on dk-post-fx. */
      background: var(--background);
    }

    ::slotted(*) {
      grid-area: 1 / 1;
    }
  `;

  @state()
  accessor #printing = false;

  #effects = new Map<Element, FxPass[]>();
  /** When the content, effects or size last changed. */
  #changed = 0;

  @provide({ context: fxContext })
  accessor #chain: FxChain = {
    set: (effect, passes) => {
      this.#effects.set(effect, passes);
      this.#requestPaint();
    },
    delete: (effect) => {
      this.#effects.delete(effect);
      this.#requestPaint();
    },
  };

  // The canvas repaints itself when its content changes, but not when the
  // slide is scaled.
  #resize = new ResizeObserver(() => this.#requestPaint());

  connectedCallback() {
    super.connectedCallback();
    this.#resize.observe(this.closest("dk-page") ?? this);
    window.addEventListener("beforeprint", this.#onPrint);
    window.addEventListener("afterprint", this.#onPrint);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#resize.disconnect();
    window.removeEventListener("beforeprint", this.#onPrint);
    window.removeEventListener("afterprint", this.#onPrint);
  }

  render() {
    const content = html`<div class="content" drawable><slot></slot></div>`;
    return supported && !this.#printing
      ? html`<canvas content="drawable" @paint=${this.#onPaint}>${content}</canvas>`
      : content;
  }

  #onPrint = (event: Event) => {
    this.#printing = event.type === "beforeprint";
  };

  #requestPaint() {
    this.#changed = performance.now();
    if (supported) this.renderRoot?.querySelector("canvas")?.requestPaint();
  }

  #tokens(scale: number): Uniforms {
    const style = getComputedStyle(this);
    return {
      unit: parseFloat(style.columnGap) * scale,
      background: toRgb(style.columnRuleColor),
      foreground: toRgb(style.outlineColor),
      primary: toRgb(style.textDecorationColor),
    };
  }

  #onPaint(event: CanvasPaintEvent) {
    if (event.changedElements.length) this.#changed = performance.now();
    const canvas = event.currentTarget as HTMLCanvasElement;
    // Unlike clientWidth, this includes the scale of the slide.
    const box = canvas.getBoundingClientRect();
    const width = Math.round(box.width * devicePixelRatio);
    const height = Math.round(box.height * devicePixelRatio);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const ctx = canvas.getContext("2d")!;
    ctx.reset();
    ctx.drawElementImage(canvas.firstElementChild!, 0, 0, width, height);

    const effects = [...this.#effects]
      .sort(([a], [b]) => inPageOrder(a, b))
      .map(([, passes]) => passes)
      .filter((passes) => passes.length);
    if (!effects.length) return;

    const result = runPasses(
      canvas,
      effects,
      this.#tokens(width / canvas.clientWidth),
    );
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(result, 0, 0);

    const settle = Math.max(...effects.flat().map((pass) => pass.settle ?? 0));
    if (performance.now() - this.#changed < settle) canvas.requestPaint();
  }
}

customElements.define("dk-post-fx", DkPostFx);
