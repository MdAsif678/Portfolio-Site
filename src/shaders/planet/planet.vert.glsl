uniform sampler2D uEarth;
uniform vec2 uCursorUv;
uniform float uRevealStrength;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vRelative;
varying vec3 vEye;
varying float vReveal;

void main() {
  vec2 d = abs(uv - uCursorUv);
  d.x = min(d.x, 1.0 - d.x) * max(0.15, sin(uv.y * 3.14159)) * 2.0;
  float dist = length(d);

  // Smooth wide-radius reveal mask around cursor
  float reveal = (1.0 - smoothstep(0.05, 0.30, dist)) * uRevealStrength;

  // Smooth low-frequency 3D swell so vertex mesh stays silky without triangle aliasing
  vec3 earth = texture2D(uEarth, uv).rgb;
  float isLand = smoothstep(0.015, 0.12, earth.g - earth.b * 0.82);
  float elevation = reveal * (0.015 + isLand * 0.045);
  vec3 displaced = position + normal * elevation;

  vec4 world = modelMatrix * vec4(displaced, 1.0);
  vUv = uv;
  vNormal = normalize((vec4(normalMatrix * normal, 0.0) * viewMatrix).xyz);
  vRelative = (world.xyz - modelMatrix[3].xyz) / length(modelMatrix[0].xyz);
  vEye = cameraPosition - world.xyz;
  vReveal = reveal;

  gl_Position = projectionMatrix * viewMatrix * world;
}
