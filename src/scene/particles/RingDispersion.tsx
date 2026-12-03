import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGpuDisposal } from '@/hooks/useGpuDisposal';
import { experienceRefs } from '@/state/experienceRefs';
import { useExperienceStore, type QualityTier } from '@/state/useExperienceStore';
import { ringLimits, sunlight } from '@/scene/planet/materials';

// High-density 3D rocky asteroid ring belt with GPU transform + tight, punchy cursor scatter.
const ASTEROID_COUNT_BY_TIER: Record<QualityTier, number> = {
  high: 18000,
  medium: 9000,
  low: 3500,
};

const SCATTER_CONFIG = {
  radiusPx: 68,
  strength: 6.5,
  swirl: 1.9,
  spring: 0.45,
  damping: 0.34,
} as const;

const asteroidVert = /* glsl */ `
  attribute vec3 aOffset;
  attribute vec3 aScale;
  attribute vec3 aRot;
  attribute float aTone;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldRel;
  varying float vTone;

  mat3 rotXY(vec2 angles) {
    float cx = cos(angles.x);
    float sx = sin(angles.x);
    float cy = cos(angles.y);
    float sy = sin(angles.y);
    return mat3(
      cy,      0.0,  sy,
      sx * sy, cx,  -sx * cy,
     -cx * sy, sx,   cx * cy
    );
  }

  void main() {
    vUv = uv;
    vTone = aTone;

    vec2 tumble = aRot.xy + uTime * (0.14 + 0.25 * fract(aRot.z * 3.17));
    mat3 rot = rotXY(tumble);

    vec3 localPos = rot * (position * aScale) + aOffset;
    vec3 localNorm = normalize(rot * normal);

    vNormalWorld = normalize(mat3(modelMatrix) * localNorm);
    vWorldRel = mat3(modelMatrix) * localPos / length(modelMatrix[0].xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(localPos, 1.0);
  }
`;

const asteroidFrag = /* glsl */ `
  uniform sampler2D uRockMap;
  uniform vec3 uSun;
  uniform float uAssembly;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldRel;
  varying float vTone;

  void main() {
    float t = max(0.0, -dot(vWorldRel, uSun));
    float clearance = length(vWorldRel + t * uSun);
    float eclipse = smoothstep(0.91, 1.02, clearance);

    vec3 n = normalize(vNormalWorld);
    float ndl = max(dot(n, uSun), 0.0);
    float fill = max(dot(n, normalize(vec3(-0.35, 0.6, 0.45))), 0.0);
    float diffuse = 0.11 + ndl * 1.18 + fill * 0.22;

    vec3 tex = texture2D(uRockMap, vUv).rgb;
    vec3 albedo = tex * vec3(0.69, 0.60, 0.49) * vTone;
    vec3 lit = albedo * diffuse * mix(0.08, 1.16, eclipse);
    float alpha = smoothstep(0.0, 0.14, uAssembly);

    gl_FragColor = vec4(lit, alpha);
    #include <colorspace_fragment>
  }
`;

function createRng(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function sampleRingBand(rand: () => number): { radius: number; tone: number } {
  const band = rand();
  if (band < 0.15) {
    return { radius: ringLimits[0] + 0.03 + rand() * 0.35, tone: 0.65 + rand() * 0.24 };
  }
  if (band < 0.74) {
    return { radius: 1.49 + rand() * 0.43, tone: 0.85 + rand() * 0.32 };
  }
  return { radius: 2.00 + rand() * 0.32, tone: 0.72 + rand() * 0.26 };
}

const TEMP_ORIGIN = new THREE.Vector3();
const TEMP_DIR = new THREE.Vector3();
const TEMP_INV = new THREE.Matrix4();
const TEMP_SHOVE = new THREE.Vector3();
const TEMP_CAM_RIGHT = new THREE.Vector3();
const TEMP_CAM_UP = new THREE.Vector3();
const TEMP_CAM_BACK = new THREE.Vector3();
const TEMP_NDC = new THREE.Vector2();
const TEMP_RAYCASTER = new THREE.Raycaster();

/**
 * High-density 3D sculpted asteroid ring belt (zero ring outline, zero flat dots)
 * with tight-radius ParticleObject spring-swirl cursor scatter.
 */
export function RingDispersion() {
  const { gl, camera, size } = useThree();
  const qualityTier = useExperienceStore((s) => s.qualityTier);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const asteroidCount = ASTEROID_COUNT_BY_TIER[qualityTier];
  const lunarMap = useLoader(THREE.TextureLoader, '/textures/moon.webp');

  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const snappedRef = useRef(false);

  const pointer = useRef({
    active: false,
    x: 0,
    y: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    speed: 0,
    shoveX: 0,
    shoveY: 0,
    energy: 1,
  });

  useEffect(() => {
    const dom = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const p = pointer.current;
      const now = performance.now();

      if (p.active && p.lastTime) {
        const dt = Math.max((now - p.lastTime) / 1000, 1e-3);
        const dx = x - p.lastX;
        const dy = y - p.lastY;
        const speed = Math.hypot(dx, dy) / dt;
        p.speed += (speed - p.speed) * 0.4;
        if (speed > 1) {
          const inv = 1 / Math.max(Math.hypot(dx, dy), 1e-3);
          p.shoveX += (dx * inv - p.shoveX) * 0.45;
          p.shoveY += (dy * inv - p.shoveY) * 0.45;
        }
      }
      p.x = x;
      p.y = y;
      p.lastX = x;
      p.lastY = y;
      p.lastTime = now;
      p.active = true;
      p.energy = 1;
    };

    const onLeave = () => {
      pointer.current.active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [gl]);

  // Crisp, irregular 20-face rock silhouette (keeps GPU cost low at 18,000 instances).
  const baseGeo = useMemo(() => {
    const raw = new THREE.IcosahedronGeometry(1, 0).toNonIndexed();
    const pos = raw.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r =
        0.92 +
        0.18 * Math.sin(x * 3.4 + y * 4.8) * Math.cos(z * 4.7) +
        0.09 * Math.sin(z * 8.5 - y * 7.8);
      pos.setXYZ(i, x * r * 1.24, y * r * 0.72, z * r * 0.94);
    }
    raw.computeVertexNormals();
    return raw;
  }, []);

  const asteroidState = useMemo(() => {
    const geo = new THREE.InstancedBufferGeometry();
    geo.attributes.position = baseGeo.attributes.position;
    geo.attributes.normal = baseGeo.attributes.normal;
    geo.attributes.uv = baseGeo.attributes.uv;
    geo.instanceCount = asteroidCount;

    const offsets = new Float32Array(asteroidCount * 3);
    const homes = new Float32Array(asteroidCount * 3);
    const velocities = new Float32Array(asteroidCount * 3);
    const scales = new Float32Array(asteroidCount * 3);
    const rotations = new Float32Array(asteroidCount * 3);
    const tones = new Float32Array(asteroidCount);
    const rand = createRng(7331);

    for (let i = 0; i < asteroidCount; i++) {
      const ix = i * 3;
      const band = sampleRingBand(rand);
      const angle = rand() * Math.PI * 2;
      const hx = Math.cos(angle) * band.radius;
      const hy = Math.sin(angle) * band.radius;
      const hz = (rand() - 0.5) * 0.024;

      homes[ix] = hx;
      homes[ix + 1] = hy;
      homes[ix + 2] = hz;

      // Swirling cloud at load start so 18k tiny asteroids visibly pull into ring orbit.
      const swirlAngle = angle - 1.25 - rand() * 1.35;
      const spreadR = band.radius + 0.30 + (rand() - 0.3) * 0.70;
      offsets[ix] = Math.cos(swirlAngle) * spreadR;
      offsets[ix + 1] = Math.sin(swirlAngle) * spreadR;
      offsets[ix + 2] = (rand() - 0.5) * 0.62;

      const baseScale = 0.0014 + Math.pow(rand(), 2.8) * 0.0076;
      scales[ix] = baseScale * (0.85 + rand() * 0.35);
      scales[ix + 1] = baseScale * (0.75 + rand() * 0.35);
      scales[ix + 2] = baseScale * (0.80 + rand() * 0.35);

      rotations[ix] = rand() * Math.PI * 2;
      rotations[ix + 1] = rand() * Math.PI * 2;
      rotations[ix + 2] = rand() * Math.PI * 2;
      tones[i] = band.tone;
    }

    const offsetAttr = new THREE.InstancedBufferAttribute(offsets, 3);
    offsetAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aOffset', offsetAttr);
    geo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 3));
    geo.setAttribute('aRot', new THREE.InstancedBufferAttribute(rotations, 3));
    geo.setAttribute('aTone', new THREE.InstancedBufferAttribute(tones, 1));

    return { geo, offsetAttr, offsets, homes, velocities };
  }, [asteroidCount, baseGeo]);

  const uniforms = useMemo(
    () => ({
      uRockMap: { value: lunarMap },
      uSun: { value: sunlight },
      uAssembly: { value: 0 },
      uTime: { value: 0 },
    }),
    [lunarMap]
  );

  useGpuDisposal([baseGeo, asteroidState.geo]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30);
    if (experienceRefs.flight > 1.98) return;

    const assembly = experienceRefs.ringAssembly;
    const pState = pointer.current;
    pState.speed *= Math.exp(-3 * delta);

    if (matRef.current) {
      matRef.current.uniforms.uAssembly.value = assembly;
      matRef.current.uniforms.uTime.value += reducedMotion ? 0 : delta;
    }

    const { offsetAttr, offsets: ap, homes: ah, velocities: av } = asteroidState;

    if ((reducedMotion || experienceRefs.skipEntrance) && !snappedRef.current) {
      snappedRef.current = true;
      ap.set(ah);
      av.fill(0);
      offsetAttr.needsUpdate = true;
      pState.energy = 0;
    }

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.z += delta * 0.015;
    }

    if (reducedMotion || (!pState.active && assembly >= 0.999 && pState.energy < 0.002)) {
      return;
    }

    const stiffness = 60 * SCATTER_CONFIG.spring * (0.14 + 0.86 * assembly);
    const dampingRate = 3 + 12 * SCATTER_CONFIG.damping;
    const decay = Math.exp(-dampingRate * delta);

    let pushing = false;
    let ox = 0,
      oy = 0,
      oz = 0,
      dx = 0,
      dy = 0,
      dz = 1;
    let localRadius = 0;
    let pushAccel = 0;
    let shove = 0;

    if (pState.active && groupRef.current && assembly > 0.35) {
      const width = Math.max(size.width, 1);
      const height = Math.max(size.height, 1);
      TEMP_NDC.set((pState.x / width) * 2 - 1, -(pState.y / height) * 2 + 1);
      TEMP_RAYCASTER.setFromCamera(TEMP_NDC, camera);

      groupRef.current.updateWorldMatrix(true, false);
      TEMP_INV.copy(groupRef.current.matrixWorld).invert();
      TEMP_ORIGIN.copy(TEMP_RAYCASTER.ray.origin).applyMatrix4(TEMP_INV);
      TEMP_DIR.copy(TEMP_RAYCASTER.ray.direction).transformDirection(TEMP_INV).normalize();

      const worldScale = Math.max(experienceRefs.heroRadius, 1e-3);
      const camDist = camera.position.distanceTo(experienceRefs.heroPosition);
      const worldPerPx =
        (2 * camDist * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov) / 2)) /
        height;

      localRadius = (SCATTER_CONFIG.radiusPx * worldPerPx) / worldScale;
      pushAccel = 26 * SCATTER_CONFIG.strength;
      shove = Math.min(pState.speed / 700, 2.8) * 22 * SCATTER_CONFIG.strength;

      camera.matrixWorld.extractBasis(TEMP_CAM_RIGHT, TEMP_CAM_UP, TEMP_CAM_BACK);
      TEMP_SHOVE.set(0, 0, 0)
        .addScaledVector(TEMP_CAM_RIGHT, pState.shoveX)
        .addScaledVector(TEMP_CAM_UP, -pState.shoveY)
        .transformDirection(TEMP_INV);

      ox = TEMP_ORIGIN.x;
      oy = TEMP_ORIGIN.y;
      oz = TEMP_ORIGIN.z;
      dx = TEMP_DIR.x;
      dy = TEMP_DIR.y;
      dz = TEMP_DIR.z;
      pushing = true;
    }

    const r2max = localRadius * localRadius;
    const swirl = SCATTER_CONFIG.swirl;
    const sx = TEMP_SHOVE.x;
    const sy = TEMP_SHOVE.y;
    const sz = TEMP_SHOVE.z;
    let maxEnergy = 0;

    for (let i = 0; i < asteroidCount; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const iz = ix + 2;
      let vx = av[ix];
      let vy = av[iy];
      let vz = av[iz];

      if (pushing) {
        const wx = ap[ix] - ox;
        const wy = ap[iy] - oy;
        const wz = ap[iz] - oz;
        const proj = Math.max(wx * dx + wy * dy + wz * dz, 0);
        let rx = wx - dx * proj;
        let ry = wy - dy * proj;
        let rz = wz - dz * proj;
        const dist2 = rx * rx + ry * ry + rz * rz;

        if (dist2 < r2max) {
          const dist = Math.sqrt(dist2);
          const inv = 1 / Math.max(dist, 1e-5);
          rx *= inv;
          ry *= inv;
          rz *= inv;
          const fall = 1 - dist / localRadius;
          const f = fall * fall * delta;

          const tx = dy * rz - dz * ry;
          const ty = dz * rx - dx * rz;
          const tz = dx * ry - dy * rx;

          vx += (rx * pushAccel + tx * pushAccel * swirl + sx * shove) * f;
          vy += (ry * pushAccel + ty * pushAccel * swirl + sy * shove) * f;
          vz += (rz * pushAccel + tz * pushAccel * swirl + sz * shove) * f;
        }
      }

      const ex = ah[ix] - ap[ix];
      const ey = ah[iy] - ap[iy];
      const ez = ah[iz] - ap[iz];
      vx = (vx + ex * stiffness * delta) * decay;
      vy = (vy + ey * stiffness * delta) * decay;
      vz = (vz + ez * stiffness * delta) * decay;

      ap[ix] += vx * delta;
      ap[iy] += vy * delta;
      ap[iz] += vz * delta;
      av[ix] = vx;
      av[iy] = vy;
      av[iz] = vz;

      if (i % 32 === 0) {
        maxEnergy = Math.max(maxEnergy, Math.abs(ex) + Math.abs(vx) * 0.1);
      }
    }

    offsetAttr.needsUpdate = true;
    pState.energy = maxEnergy;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={asteroidState.geo} frustumCulled={false} renderOrder={1.2}>
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          vertexShader={asteroidVert}
          fragmentShader={asteroidFrag}
          transparent
        />
      </mesh>
    </group>
  );
}
