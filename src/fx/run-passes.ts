/**
 * One step of an effect: a GLSL function `vec4 effect(vec2 uv)`. It can read:
 * - `source`: the image from the step before
 * - `original`: the image from before the effect's first pass
 * - `previous`: what this pass drew last time, or `source` the first time
 * - `delta`: milliseconds since then, at most 50
 * - `time`: seconds since the page loaded. Set `settle: Infinity` to animate.
 * - `resolution`: the image size in pixels
 * - `unit`: the size of `--unit` in pixels
 * - `background`, `foreground`, `primary`: those tokens, as a vec3
 * - each of `uniforms`, by name: a number is a float, an array is a vec
 *
 * `uv` runs from 0 to 1, starting at the bottom left. Alpha is premultiplied.
 */
export type FxPass = {
  shader: string;
  uniforms?: Record<string, number | number[]>;
  /**
   * Milliseconds to keep redrawing after the slide changes, for passes that
   * use `previous` and take a while to catch up. Infinity never stops, for
   * passes that use `time`.
   */
  settle?: number;
};

export type Uniforms = NonNullable<FxPass["uniforms"]>;

const VERTEX = `#version 300 es
out vec2 fxUv;
void main() {
  fxUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(fxUv * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = (shader: string, uniforms: Uniforms): string => `#version 300 es
precision highp float;
uniform sampler2D source;
uniform sampler2D original;
uniform sampler2D previous;
${Object.entries(uniforms)
  .map(([name, value]) => {
    const type = typeof value === "number" ? "float" : `vec${value.length}`;
    return `uniform ${type} ${name};`;
  })
  .join("\n")}
in vec2 fxUv;
out vec4 fxColor;
#line 1
${shader}
void main() { fxColor = effect(fxUv); }`;

const compile = (gl: WebGL2RenderingContext, source: string): WebGLProgram => {
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, source],
  ] as const;
  for (const [type, text] of shaders) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`Post effect: ${gl.getShaderInfoLog(shader)}`);
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Post effect: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
};

/** What a pass drew last time. */
type Drawn = {
  texture: WebGLTexture;
  width: number;
  height: number;
  time: number;
};

const createRenderer = () => {
  const canvas = new OffscreenCanvas(1, 1);
  const gl = canvas.getContext("webgl2");
  if (!gl) throw new Error("Post effects need WebGL 2");

  const programs = new Map<string, WebGLProgram>();
  const framebuffer = gl.createFramebuffer();
  const createTexture = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  };
  // One to read, one to write, and one to hold `original`.
  const textures = [createTexture(), createTexture(), createTexture()];
  // By pass, so a pass that goes away takes its texture with it.
  const drawn = new WeakMap<FxPass, Drawn>();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const run = (
    image: HTMLCanvasElement,
    effects: FxPass[][],
    tokens: Uniforms,
  ): OffscreenCanvas => {
    const { width, height } = image;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      for (const texture of textures) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
          gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0,
          gl.RGBA, gl.UNSIGNED_BYTE, null,
        );
      }
    }
    gl.viewport(0, 0, width, height);

    let source = textures[0];
    gl.bindTexture(gl.TEXTURE_2D, source);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

    const now = performance.now();
    const last = effects.at(-1)?.at(-1);
    for (const passes of effects) {
      const original = source;
      for (const pass of passes) {
        const before = drawn.get(pass);
        const fits = before?.width === width && before.height === height;
        const uniforms = {
          time: now / 1000,
          // After a pause, a full delta would skip straight past any trail.
          delta: before ? Math.min(now - before.time, 50) : 0,
          resolution: [width, height],
          ...tokens,
          ...pass.uniforms,
        };
        const code = fragment(pass.shader, uniforms);
        const program = programs.get(code) ?? compile(gl, code);
        programs.set(code, program);
        gl.useProgram(program);

        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, fits ? before.texture : source);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, original);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, source);
        gl.uniform1i(gl.getUniformLocation(program, "source"), 0);
        gl.uniform1i(gl.getUniformLocation(program, "original"), 1);
        const previous = gl.getUniformLocation(program, "previous");
        gl.uniform1i(previous, 2);
        for (const [name, value] of Object.entries(uniforms)) {
          const values = [value].flat();
          const set = `uniform${values.length as 1 | 2 | 3 | 4}fv` as const;
          gl[set](gl.getUniformLocation(program, name), values);
        }

        // The very last pass draws to the canvas, the others to a texture.
        const target = textures.find((t) => t !== source && t !== original)!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, pass === last ? null : framebuffer);
        if (pass !== last) {
          gl.framebufferTexture2D(
            gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0,
          );
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Only shaders that use `previous` have a location for it.
        if (previous) {
          const texture = before?.texture ?? createTexture();
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, width, height, 0);
          drawn.set(pass, { texture, width, height, time: now });
        }
        source = target;
      }
    }
    return canvas;
  };

  return { gl, run };
};

let renderer: ReturnType<typeof createRenderer> | undefined;

/**
 * Run an image through each effect in turn. The canvas returned is reused by
 * the next call: browsers limit how many WebGL contexts can be live at once,
 * so every slide shares one. `tokens` are uniforms that every pass gets.
 */
export const runPasses = (
  image: HTMLCanvasElement,
  effects: FxPass[][],
  tokens: Uniforms,
): OffscreenCanvas => {
  if (!renderer || renderer.gl.isContextLost()) renderer = createRenderer();
  return renderer.run(image, effects, tokens);
};
