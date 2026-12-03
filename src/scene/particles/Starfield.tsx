import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGpuDisposal } from '@/hooks/useGpuDisposal';
import { useExperienceStore, type QualityTier } from '@/state/useExperienceStore';

const STAR_COUNT_BY_TIER: Record<QualityTier, number> = {
  high: 2600,
  medium: 1400,
  low: 600,
};

const starVert = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uDpr;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    float twinkle = 0.65 + 0.35 * sin(uTime * (1.4 + fract(aPhase) * 2.4) + aPhase * 6.28318);
    vTwinkle = twinkle;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uDpr * (0.85 + 0.35 * twinkle) * (76.0 / max(-mvPos.z, 1.0)), 1.6, 15.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const starFrag = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    // Crisp bright stellar core + subtle 4-point gleam
    float core = exp(-d * 7.2);
    float crossGleam = exp(-abs(c.x) * 16.0) * exp(-abs(c.y) * 4.2) + exp(-abs(c.y) * 16.0) * exp(-abs(c.x) * 4.2);
    float glow = clamp(core + crossGleam * 0.48, 0.0, 1.0);

    gl_FragColor = vec4(vColor * (1.05 + 0.65 * vTwinkle), glow * (0.72 + 0.28 * vTwinkle));
    #include <colorspace_fragment>
  }
`;

/**
 * Shiny, twinkling deep-space starfield behind Saturn and the descent stages.
 */
export function Starfield() {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const qualityTier = useExperienceStore((s) => s.qualityTier);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const count = STAR_COUNT_BY_TIER[qualityTier];

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const palette = [
      [1.0, 1.0, 1.0],
      [0.82, 0.90, 1.0],
      [1.0, 0.94, 0.82],
      [0.74, 0.86, 1.0],
    ];

    for (let i = 0; i < count; i++) {
      const r = 20 + nextRand() * 52;
      const theta = nextRand() * Math.PI * 2;
      const phi = Math.acos(2 * nextRand() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = -10 - Math.abs(r * Math.cos(phi));

      // Mix mostly pinpoints with ~12% brighter hero stars
      const isHero = nextRand() > 0.88;
      sizes[i] = isHero ? 2.4 + nextRand() * 2.2 : 0.9 + nextRand() * 1.4;
      phases[i] = nextRand();

      const c = palette[Math.floor(nextRand() * palette.length)];
      const brightness = isHero ? 1.0 : 0.55 + nextRand() * 0.45;
      colors[i * 3] = c[0] * brightness;
      colors[i * 3 + 1] = c[1] * brightness;
      colors[i * 3 + 2] = c[2] * brightness;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
    }),
    []
  );

  useGpuDisposal([geometry]);

  useFrame(({ gl }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += reducedMotion ? 0 : dt;
      matRef.current.uniforms.uDpr.value = gl.getPixelRatio();
    }
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y += dt * 0.0008;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} renderOrder={-1}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={starVert}
        fragmentShader={starFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
