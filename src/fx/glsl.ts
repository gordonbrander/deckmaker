/** GLSL that several effects share. */

/** `average(center, size)`: the average color of a box, both in uv. */
export const AVERAGE = `
vec4 average(vec2 center, vec2 size) {
  vec4 sum = vec4(0.0);
  for (float x = -1.5; x <= 1.5; x++) {
    for (float y = -1.5; y <= 1.5; y++) {
      sum += texture(source, center + vec2(x, y) / 4.0 * size);
    }
  }
  return sum / 16.0;
}`;

/** `random(p)`: from 0 to 1, always the same for the same whole numbers. */
export const RANDOM = `
float random(vec2 p) {
  uvec2 n = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u);
  uint hash = (n.x ^ n.y) * 1597334673u;
  hash = (hash ^ (hash >> 15)) * 2246822519u;
  return float(hash ^ (hash >> 13)) / 4294967295.0;
}`;

/**
 * Splits a color into how much ink it takes and what color that ink is, so
 * that covering that much of the background with it averages out to the color.
 */
export const INK = `
float inkAmount(vec3 color) {
  vec3 change = abs(color - background);
  return min(max(change.r, max(change.g, change.b)) * 1.1, 1.0);
}
vec3 inkColor(vec3 color) {
  return clamp(background + (color - background) / max(inkAmount(color), 0.01), 0.0, 1.0);
}`;

/** A pass that keeps only what's brighter than the `threshold` uniform. */
export const BRIGHT = `
vec4 effect(vec2 uv) {
  vec4 color = texture(source, uv);
  float brightness = max(color.r, max(color.g, color.b));
  return color * smoothstep(threshold - 0.1, threshold + 0.1, brightness);
}`;

/**
 * A pass that blurs by `size` units along `direction`. Run it once across and
 * once down, which is much cheaper than both together.
 */
export const BLUR = `
vec4 effect(vec2 uv) {
  vec4 sum = vec4(0.0);
  float total = 0.0;
  for (float i = -24.0; i <= 24.0; i++) {
    float weight = exp(-4.0 * i * i / (24.0 * 24.0));
    sum += weight * texture(source, uv + direction * size * unit / resolution * i / 24.0);
    total += weight;
  }
  return sum / total;
}`;
