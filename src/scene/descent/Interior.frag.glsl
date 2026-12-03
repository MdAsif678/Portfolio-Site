uniform sampler2D uCloud;
uniform float uChapter;
uniform float uAlpha;
uniform float uImpact;
uniform float uAspect;
uniform float uTime;
uniform float uShock;
uniform float uFlash;
varying vec2 vUv;

// Advected image coordinates preserve the fine structure of photographed clouds,
// with radial shockwaves on layer collisions and core-explosion flash before blackout.
void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float dist = length(p);

  // Layer-breach radial ripple distortion
  float ripple = sin(dist * 24.0 - uTime * 14.0) * exp(-dist * 2.8) * uShock * 0.032;
  vec2 dir = dist > 0.001 ? p / dist : vec2(0.0);
  vec2 distorted = p + dir * ripple;

  float depth = uChapter;
  vec2 q = distorted * 0.55 + vec2(0.42, 0.48 - depth * 0.08);
  float phase = uTime * 0.028;
  float deep = smoothstep(1.3, 2.2, depth);
  q *= mat2(0.95, 0.31, -0.31, 0.95);
  q.y += 0.09 * sin(q.x * 6.0 + depth + phase);
  vec2 curl = vec2(sin(distorted.y * 3.7 + phase), cos(distorted.x * 4.9 - phase)) * 0.065;
  float drift = texture2D(uCloud, fract(q * 0.74 + curl)).g;
  q += vec2(drift * 0.085, drift * 0.07);
  vec3 bands = texture2D(uCloud, fract(q + vec2(0.012 * phase, 0.0))).rgb;
  float relief = dot(bands, vec3(0.30, 0.57, 0.13));
  float curls = sin(16.0 * q.y + drift * 9.0 + sin(6.0 * q.x));
  float folds = 1.0 - abs(sin(q.y * 13.0 + drift * 8.0 + 2.0 * sin(q.x * 4.0)));
  float ridge = pow(folds, 5.0);

  vec3 clouds = mix(vec3(0.09, 0.077, 0.062), vec3(0.76, 0.63, 0.44), relief);
  vec3 fluid = mix(vec3(0.024, 0.095, 0.125), vec3(0.33, 0.54, 0.55), smoothstep(-0.45, 1.2, relief + curls * 0.23));
  vec3 metal = mix(vec3(0.065, 0.079, 0.11), vec3(0.63, 0.71, 0.75), ridge * 0.82 + relief * 0.23);
  vec3 mantle = mix(vec3(0.105, 0.041, 0.026), vec3(0.90, 0.40, 0.16), pow(relief, 2.0) + ridge * 0.33);

  vec3 color = mix(clouds, fluid, smoothstep(0.36, 0.82, depth));
  color = mix(color, metal, deep);
  color = mix(color, mantle, smoothstep(2.35, 2.86, depth));

  float directional = 0.36 + 0.64 * smoothstep(-0.55, 1.15, distorted.x + 0.46 * distorted.y);
  color *= directional * (0.83 + 0.17 * cos(3.0 * q.y + drift));

  // Shock-heated ionization ring during layer collision
  float shockBand = exp(-pow((dist - 0.36) * 6.5, 2.0)) * uShock;
  vec3 shockColor = mix(vec3(1.0, 0.72, 0.38), vec3(0.45, 0.86, 1.0), smoothstep(0.6, 1.8, depth) * (1.0 - smoothstep(2.1, 2.8, depth)));
  color += shockColor * shockBand * 0.55;

  // Core explosion flare right before total blackout
  float burstGlow = exp(-dist * 2.2) * uFlash;
  color += vec3(1.0, 0.68, 0.32) * burstGlow * 1.4;

  gl_FragColor = vec4(color * (1.0 - uImpact), uAlpha);
}
