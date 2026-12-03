uniform sampler2D uProfile;
uniform vec2 uRingLimits;
uniform vec3 uSun;
uniform float uAssembly;
varying vec2 vPlane;
varying vec3 vRelative;

void main() {
  float radius = length(vPlane);
  float r = (radius - uRingLimits.x) / (uRingLimits.y - uRingLimits.x);
  vec4 ring = texture2D(uProfile, vec2(clamp(r, 0.0, 1.0), 0.5));
  float t = max(0.0, -dot(vRelative, uSun));
  float clearance = length(vRelative + t * uSun);
  float light = smoothstep(0.91, 1.02, clearance);

  float angle = fract(atan(vPlane.y, vPlane.x) / 6.2831853 + 0.5);
  float tip = mix(-0.06, 1.06, uAssembly);
  float assembled = 1.0 - smoothstep(tip - 0.06, tip, angle + 0.008 * r);

  // Subtle translucent sheet beneath the 3D rocky asteroid belt.
  gl_FragColor = vec4(ring.rgb * mix(0.045, 1.25, light), ring.a * assembled * 0.45);
  #include <colorspace_fragment>
}
