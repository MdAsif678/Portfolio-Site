uniform sampler2D uSurface;
uniform sampler2D uEarth;
uniform sampler2D uRings;
uniform vec3 uSun;
uniform vec3 uRingNormal;
uniform vec3 uRingAxis;
uniform float uAssembly;
uniform vec2 uRingLimits;
uniform vec2 uCursorUv;
uniform float uRevealStrength;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vRelative;
varying vec3 vEye;
varying float vReveal;

float earthHeight(vec2 uv) {
  vec3 tex = texture2D(uEarth, uv).rgb;
  float luma = dot(tex, vec3(0.299, 0.587, 0.114));
  float land = smoothstep(0.012, 0.11, tex.g - tex.b * 0.82);
  return land * (0.55 + luma * 0.65);
}

void main() {
  vec3 surface = texture2D(uSurface, vUv).rgb;
  vec3 earth = texture2D(uEarth, vUv).rgb;

  vec2 d = abs(vUv - uCursorUv);
  d.x = min(d.x, 1.0 - d.x) * max(0.15, sin(vUv.y * 3.14159)) * 2.0;
  float reveal = (1.0 - smoothstep(0.05, 0.30, length(d))) * uRevealStrength;

  float isLand = smoothstep(0.012, 0.11, earth.g - earth.b * 0.82);
  vec3 vividEarth = mix(earth * vec3(0.86, 1.04, 1.25), earth * vec3(1.04, 1.26, 0.94), isLand);
  surface = mix(surface, vividEarth, reveal);

  // Intersect sunlight ray with equatorial ring plane for planet ring shadow.
  float t = -dot(vRelative, uRingNormal) / dot(uSun, uRingNormal);
  float radius = length(vRelative + t * uSun);
  float r = (radius - uRingLimits.x) / (uRingLimits.y - uRingLimits.x);
  float shadow = texture2D(uRings, vec2(clamp(r, 0.0, 1.0), 0.5)).a
    * step(0.0, t) * step(0.0, r) * step(r, 1.0);
  vec3 intersection = vRelative + t * uSun;
  float angle = fract(atan(dot(intersection, cross(uRingNormal, uRingAxis)), dot(intersection, uRingAxis)) / 6.2831853 + 0.5);
  float tip = mix(-0.055, 1.055, uAssembly);
  shadow *= 1.0 - smoothstep(tip - 0.045, tip, angle + 0.007 * r);

  // Smooth per-pixel central-difference normal perturbation (no flat triangle faceting).
  vec3 n = normalize(vNormal);
  vec2 texel = vec2(0.0018, 0.0036);
  float hx = earthHeight(vUv + vec2(texel.x, 0.0)) - earthHeight(vUv - vec2(texel.x, 0.0));
  float hy = earthHeight(vUv + vec2(0.0, texel.y)) - earthHeight(vUv - vec2(0.0, texel.y));
  vec3 upRef = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(upRef, n));
  vec3 bitangent = cross(n, tangent);
  n = normalize(n - (tangent * hx + bitangent * hy) * reveal * 1.45);

  float mu = dot(n, uSun);
  float daylight = max(mu, 0.0) * (1.0 - shadow * 0.86);
  float grazing = pow(1.0 - clamp(dot(n, normalize(vEye)), 0.0, 1.0), 4.0);

  vec3 radiance = surface * (vec3(0.009, 0.011, 0.016) + 1.32 * daylight);
  radiance += vec3(0.055, 0.046, 0.035) * grazing * smoothstep(-0.02, 0.65, mu);

  // Soft ocean specular glint + atmospheric cyan halo over the raised Earth patch.
  vec3 halfVec = normalize(uSun + normalize(vEye));
  float oceanGlint = pow(max(dot(n, halfVec), 0.0), 28.0) * (1.0 - isLand) * reveal;
  radiance += vec3(0.32, 0.56, 0.82) * oceanGlint * 0.45;

  float atmoRim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vEye)), 0.0, 1.0), 2.5);
  radiance += vec3(0.18, 0.60, 0.96) * vReveal * (0.28 * atmoRim + 0.05) * (0.25 + 0.75 * max(mu, 0.0));

  gl_FragColor = vec4(radiance, 1.0);
  #include <colorspace_fragment>
}
