varying vec2 vPlane;
varying vec3 vRelative;
void main() {
  vPlane = position.xy;
  vRelative = mat3(modelMatrix) * position / length(modelMatrix[0].xyz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
