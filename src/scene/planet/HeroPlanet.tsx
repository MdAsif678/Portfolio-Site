import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import vertexShader from '@/shaders/planet/planet.vert.glsl';
import fragmentShader from '@/shaders/planet/planet.frag.glsl';
import { experienceRefs } from '@/state/experienceRefs';
import { useExperienceStore } from '@/state/useExperienceStore';
import { RingSystem } from './RingSystem';
import { axialTilt, ringAxis, ringLimits, ringNormal, sunlight } from './materials';
import { worldHeight, centeredRadius, smooth } from '../descent/trajectory';

export function HeroPlanet() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const group = useRef<THREE.Group>(null);
  const sphere = useRef<THREE.Mesh>(null);
  const drag = useRef({ id: -1, x: 0, y: 0, yaw: 1.4, pitch: 0 });
  const arrived = useRef(false);
  const entranceStart = useRef<number | null>(null);
  const reduced = useExperienceStore((s) => s.reducedMotion);
  const tier = useExperienceStore((s) => s.qualityTier);
  const [surface, earth, rings] = useLoader(THREE.TextureLoader, [
    '/textures/saturn.webp',
    '/textures/earth.webp',
    '/textures/ring.webp',
  ]);

  const uniforms = useMemo(() => {
    for (const texture of [surface, earth, rings]) texture.colorSpace = THREE.SRGBColorSpace;
    surface.wrapS = earth.wrapS = THREE.RepeatWrapping;
    return {
      uSurface: { value: surface },
      uEarth: { value: earth },
      uRings: { value: rings },
      uSun: { value: sunlight },
      uRingAxis: { value: ringAxis },
      uAssembly: { value: 0 },
      uRingNormal: { value: ringNormal },
      uRingLimits: { value: new THREE.Vector2(...ringLimits) },
      uCursorUv: { value: new THREE.Vector2(0.5, 0.5) },
      uRevealStrength: { value: 0 },
    };
  }, [surface, earth, rings]);

  useEffect(() => {
    document.documentElement.classList.add('live-planet');
    function release() {
      drag.current.id = -1;
      experienceRefs.isHeroPlanetHovered = false;
      experienceRefs.isRingHovered = false;
      experienceRefs.ringCursorLocal.set(99, 99);
      document.documentElement.removeAttribute('data-planet-cursor');
    }
    const turn = () => {
      drag.current.yaw += Math.PI / 4;
    };
    window.addEventListener('astra:rotate', turn);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      release();
      document.documentElement.classList.remove('live-planet');
      window.removeEventListener('astra:rotate', turn);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, []);

  useFrame(({ size, clock }, delta) => {
    if (!group.current || !sphere.current) return;
    const time = clock.elapsedTime;
    if (entranceStart.current === null) entranceStart.current = time;

    const f = experienceRefs.flight;
    const t = reduced || experienceRefs.skipEntrance ? 4 : time - entranceStart.current;
    const grow = smooth(t, 0, 0.72);
    experienceRefs.ringAssembly = smooth(t, 0.25, 2.15);
    const shift = smooth(t, 2.22, 3.38);
    experienceRefs.heroEntranceProgress = shift;

    if (!arrived.current && shift > 0.12) {
      arrived.current = true;
      window.dispatchEvent(new Event('astra:arrived'));
    }

    const aspect = size.width / size.height;
    const width = worldHeight * aspect;
    const compact = size.width < 760;
    const center = centeredRadius(aspect);
    const final = compact
      ? Math.min(width * 0.49, worldHeight * 0.245)
      : Math.min(worldHeight * 0.395, width * 0.28);

    const position = shift * (1 - smooth(f, 0, 0.88));
    const radius = THREE.MathUtils.lerp(center * (0.008 + 0.992 * grow), final, position);

    group.current.visible = f < 1.98;
    group.current.scale.setScalar(radius);
    group.current.position.set(
      width * (compact ? 0.245 : 0.415) * position,
      worldHeight * (compact ? 0.215 : -0.015) * position,
      0
    );

    experienceRefs.heroPosition.copy(group.current.position);
    experienceRefs.heroRadius = radius;

    const action = drag.current;
    if (!reduced) action.yaw += Math.min(delta, 0.05) * 0.024;
    sphere.current.rotation.set(
      THREE.MathUtils.damp(sphere.current.rotation.x, action.pitch, 12, delta),
      THREE.MathUtils.damp(sphere.current.rotation.y, action.yaw, 12, delta),
      0,
      'XYZ'
    );

    if (!material.current) return;
    material.current.uniforms.uAssembly.value = experienceRefs.ringAssembly;
    material.current.uniforms.uRevealStrength.value = THREE.MathUtils.damp(
      material.current.uniforms.uRevealStrength.value,
      experienceRefs.isHeroPlanetHovered ? 1 : 0,
      5,
      delta
    );
  });

  const move = (event: ThreeEvent<PointerEvent>) => {
    if (event.uv) material.current?.uniforms.uCursorUv.value.copy(event.uv);
    experienceRefs.isHeroPlanetHovered = true;
    const action = drag.current;
    const dragging = action.id === event.pointerId;
    document.documentElement.dataset.planetCursor = dragging ? 'grabbing' : 'grab';
    if (dragging) {
      action.yaw += (event.clientX - action.x) * 0.007;
      action.pitch = THREE.MathUtils.clamp(action.pitch + (event.clientY - action.y) * 0.003, -0.28, 0.28);
      action.x = event.clientX;
      action.y = event.clientY;
    }
  };

  return (
    <group ref={group} rotation={axialTilt}>
      <group scale={[1, 0.92, 1]}>
        <mesh
          ref={sphere}
          onPointerMove={move}
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary) return;
            Object.assign(drag.current, { id: e.pointerId, x: e.clientX, y: e.clientY });
            (e.target as Element | null)?.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerOut={() => {
            if (drag.current.id >= 0) return;
            experienceRefs.isHeroPlanetHovered = false;
            document.documentElement.removeAttribute('data-planet-cursor');
          }}
        >
          <sphereGeometry args={[1, tier === 'low' ? 80 : 160, tier === 'low' ? 48 : 100]} />
          <shaderMaterial
            ref={material}
            uniforms={uniforms}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
          />
        </mesh>
      </group>
      <RingSystem profile={rings} />
    </group>
  );
}
