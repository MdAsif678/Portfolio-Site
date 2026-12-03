import { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceRefs } from '@/state/experienceRefs';
import { useGpuDisposal } from '@/hooks/useGpuDisposal';
import { useExperienceStore } from '@/state/useExperienceStore';
import { centeredRadius, layerCollisionPulse, rockAt, smooth } from './trajectory';
import fragmentShader from './Interior.frag.glsl';

const vertexShader = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.99,1.);}';

const trailVert = /* glsl */ `
  attribute vec4 aSpark;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uShock;
  uniform float uDpr;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    float phase = fract(aSpark.x + uTime * (1.2 + aSpark.y * 1.4));
    float spread = (0.28 + aSpark.z * 0.85) * (0.4 + phase * 1.8) * (1.0 + uShock * 1.35);
    float angle = aSpark.w * 6.2831853 + phase * 1.8;

    // Stream backward along +Z and radially outward behind the diving asteroid
    vec3 offset = vec3(
      cos(angle) * spread * (0.45 + uShock * 0.7),
      sin(angle) * spread * (0.45 + uShock * 0.7),
      phase * (3.6 + aSpark.y * 2.4)
    );

    vec4 mvPos = modelViewMatrix * vec4(offset, 1.0);
    gl_PointSize = clamp((1.6 + aSpark.y * 2.6) * (1.0 + uShock * 0.8) * uDpr * (1.0 - phase * 0.55), 1.0, 10.0);
    vAlpha = (1.0 - phase) * smoothstep(0.0, 0.14, phase) * uIntensity;
    vHeat = (1.0 - phase) * (0.5 + 0.5 * uShock);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const trailFrag = /* glsl */ `
  uniform vec3 uLayerColor;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    float soft = smoothstep(0.25, 0.02, d);
    vec3 col = mix(uLayerColor, vec3(1.0, 0.86, 0.62), vHeat);
    gl_FragColor = vec4(col, soft * vAlpha);
    #include <colorspace_fragment>
  }
`;

const blastVert = /* glsl */ `
  attribute vec4 aBlast;
  uniform float uProgress;
  uniform float uDpr;
  varying float vFade;

  void main() {
    float speed = 0.6 + aBlast.w * 2.4;
    vec3 dir = normalize(aBlast.xyz);
    vec3 pos = dir * (uProgress * speed * 6.5);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp((2.2 + aBlast.w * 3.8) * uDpr * (1.0 - uProgress * 0.6), 1.0, 14.0);
    vFade = smoothstep(0.0, 0.12, uProgress) * (1.0 - smoothstep(0.45, 1.0, uProgress));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const blastFrag = /* glsl */ `
  uniform float uProgress;
  varying float vFade;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    float soft = smoothstep(0.25, 0.01, d);
    vec3 col = mix(vec3(1.0, 0.92, 0.72), vec3(0.95, 0.32, 0.08), uProgress);
    gl_FragColor = vec4(col, soft * vFade);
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

export function Descent({ end }: { end: number }) {
  const reduced = useExperienceStore((s) => s.reducedMotion);
  const material = useRef<THREE.ShaderMaterial>(null);
  const rock = useRef<THREE.Mesh>(null);
  const rockMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const interior = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.DirectionalLight>(null);

  const trailGroup = useRef<THREE.Group>(null);
  const trailMat = useRef<THREE.ShaderMaterial>(null);
  const shockRing = useRef<THREE.Mesh>(null);
  const shockRingMat = useRef<THREE.MeshBasicMaterial>(null);
  const explosionSphere = useRef<THREE.Mesh>(null);
  const explosionMat = useRef<THREE.MeshBasicMaterial>(null);
  const blastPoints = useRef<THREE.Points>(null);
  const blastMat = useRef<THREE.ShaderMaterial>(null);

  const prevPos = useRef(new THREE.Vector3());

  const [lunar, cloud] = useLoader(THREE.TextureLoader, ['/textures/moon.webp', '/textures/jovian.webp']);

  const uniforms = useMemo(
    () => ({
      uImpact: { value: 0 },
      uCloud: { value: cloud },
      uTime: { value: 0 },
      uAlpha: { value: 0 },
      uAspect: { value: 1 },
      uChapter: { value: 0 },
      uShock: { value: 0 },
      uFlash: { value: 0 },
    }),
    [cloud]
  );

  const geometry = useMemo(() => {
    const shape = new THREE.IcosahedronGeometry(1, 9);
    const pos = shape.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const r =
        0.95 +
        0.13 * Math.sin(x * 3.4 + y * 4.8) * Math.cos(z * 4.7) +
        0.065 * Math.sin(z * 8.5 - y * 7.8) +
        0.018 * Math.sin(x * 22 + z * 17);
      pos.setXYZ(i, x * r * 1.16, y * r * 0.78, z * r);
    }
    shape.computeVertexNormals();
    return shape;
  }, []);

  const trailGeo = useMemo(() => {
    const count = 320;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sparks = new Float32Array(count * 4);
    const rand = createRng(9123);

    for (let i = 0; i < count; i++) {
      sparks[i * 4] = rand();
      sparks[i * 4 + 1] = rand();
      sparks[i * 4 + 2] = rand();
      sparks[i * 4 + 3] = rand();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSpark', new THREE.BufferAttribute(sparks, 4));
    return geo;
  }, []);

  const blastGeo = useMemo(() => {
    const count = 480;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const blast = new Float32Array(count * 4);
    const rand = createRng(5501);

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      blast[i * 4] = Math.sin(phi) * Math.cos(theta);
      blast[i * 4 + 1] = Math.sin(phi) * Math.sin(theta);
      blast[i * 4 + 2] = Math.cos(phi);
      blast[i * 4 + 3] = rand();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aBlast', new THREE.BufferAttribute(blast, 4));
    return geo;
  }, []);

  const trailUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uShock: { value: 0 },
      uDpr: { value: 1 },
      uLayerColor: { value: new THREE.Color('#f4a661') },
    }),
    []
  );

  const blastUniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uDpr: { value: 1 },
    }),
    []
  );

  useGpuDisposal([geometry, trailGeo, blastGeo]);

  useFrame(({ gl, size, camera }, dt) => {
    const f = experienceRefs.flight;
    const radius = centeredRadius(size.width / size.height);
    const collision = layerCollisionPulse(f, end);

    // Core impact & explosion window before cutting completely to black at `end`.
    const explodeProgress = smooth(f, end - 0.42, end - 0.04);
    const flash = Math.sin(smooth(f, end - 0.40, end - 0.14) * Math.PI);
    const blackout = smooth(f, end - 0.17, end - 0.02);
    const fade = 1 - blackout;

    if (rock.current && rockMaterial.current) {
      const visibleInRing = experienceRefs.ringAssembly > 0.75;
      rock.current.visible = visibleInRing && f < end - 0.28;
      prevPos.current.copy(rock.current.position);
      rockAt(
        rock.current.position,
        f,
        end,
        radius,
        experienceRefs.heroPosition,
        experienceRefs.heroRadius
      );

      const ringScale = experienceRefs.heroRadius * 0.022;
      const fallScale = radius * 0.026 * (1 - smooth(f, end - 0.35, end - 0.24));
      const detachBlend = smooth(f, 0.84, 1.24);
      const scale = THREE.MathUtils.lerp(ringScale, fallScale, detachBlend);
      rock.current.scale.setScalar(scale * smooth(experienceRefs.ringAssembly, 0.75, 0.96));

      // Faster kinetic tumble during high-speed dive and layer impacts
      const spinSpeed = 1.0 + smooth(f, 1.4, 2.2) * 1.4 + collision.pulse * 0.6;
      rock.current.rotation.set(
        0.6 + f * 1.35 * spinSpeed,
        0.85 + f * 1.75 * spinSpeed,
        f * 0.95 * spinSpeed
      );

      // Selection rim highlight in ring -> incandescent atmospheric heating during dive & collisions
      const selectionPulse = smooth(f, 0.74, 1.02) * (1 - smooth(f, 1.38, 1.75));
      const entryHeat = smooth(f, 1.68, 2.4) * (0.28 + 0.55 * smooth(f, 3.8, 5.5) + collision.pulse * 0.95);
      rockMaterial.current.emissive.set(f > 2.6 && f < 3.6 ? '#7fd7ea' : '#ff8c42');
      rockMaterial.current.emissiveIntensity = selectionPulse * 0.52 + entryHeat * fade;
    }

    // Trailing entry sparks & collision debris streaming behind the asteroid
    if (trailGroup.current && trailMat.current && rock.current) {
      const activeTrail = f > 1.36 && f < end - 0.26 && !reduced;
      trailGroup.current.visible = activeTrail;
      if (activeTrail) {
        trailGroup.current.position.copy(rock.current.position);
        trailGroup.current.scale.setScalar(radius * 0.09);
        const tu = trailMat.current.uniforms;
        tu.uTime.value += Math.min(dt, 0.05);
        tu.uDpr.value = gl.getPixelRatio();
        tu.uShock.value = collision.pulse;
        tu.uIntensity.value = smooth(f, 1.36, 1.85) * (1 - smooth(f, end - 0.42, end - 0.26));
        tu.uLayerColor.value.set(
          f > 4.2 ? '#ff7b3b' : f > 3.1 ? '#9ec5e8' : f > 2.2 ? '#5fd4e3' : '#f4a661'
        );
      }
    }

    // Expanding shockwave ring at each layer collision boundary
    if (shockRing.current && shockRingMat.current && rock.current) {
      const showRing = collision.pulse > 0.02 && !reduced;
      shockRing.current.visible = showRing;
      if (showRing) {
        shockRing.current.position.copy(rock.current.position);
        shockRing.current.lookAt(camera.position);
        const expand = radius * (0.04 + collision.age * 0.28);
        shockRing.current.scale.setScalar(expand);
        shockRingMat.current.opacity = collision.pulse * 0.72 * fade;
        shockRingMat.current.color.set(
          f > 4.2 ? '#ff9d5c' : f > 3.1 ? '#b8dcff' : f > 2.2 ? '#7de3f0' : '#ffcb85'
        );
      }
    }

    // Core sphere growing ahead of impact, then exploding into blackout
    if (core.current && coreMaterial.current) {
      core.current.visible = f > end - 1.15 && f < end - 0.02;
      core.current.position.set(0, -0.5 * radius, -0.55 * radius);
      core.current.scale.setScalar(radius * (0.816 + explodeProgress * 0.14));
      coreMaterial.current.opacity = smooth(f, end - 1.15, end - 0.65) * fade;
      coreMaterial.current.emissiveIntensity = 0.42 + flash * 2.2;
    }

    // Core impact explosion sphere + 480-particle radial blast
    if (explosionSphere.current && explosionMat.current && rock.current) {
      const exploding = f > end - 0.42 && f < end - 0.02 && !reduced;
      explosionSphere.current.visible = exploding;
      if (exploding) {
        explosionSphere.current.position.copy(rock.current.position);
        explosionSphere.current.scale.setScalar(radius * (0.04 + explodeProgress * 0.85));
        explosionMat.current.opacity = flash * 0.92 * fade;
      }
    }

    if (blastPoints.current && blastMat.current && rock.current) {
      const blasting = f > end - 0.42 && f < end - 0.02 && !reduced;
      blastPoints.current.visible = blasting;
      if (blasting) {
        blastPoints.current.position.copy(rock.current.position);
        blastPoints.current.scale.setScalar(radius * 0.24);
        blastMat.current.uniforms.uProgress.value = explodeProgress;
        blastMat.current.uniforms.uDpr.value = gl.getPixelRatio();
      }
    }

    if (interior.current) interior.current.visible = f > 1.66 && blackout < 0.999;
    if (!material.current) return;
    const values = material.current.uniforms;
    values.uImpact.value = blackout;
    values.uAspect.value = size.width / size.height;
    values.uTime.value += Math.min(dt, 0.1);
    values.uChapter.value = Math.max(0, f - 2);
    values.uAlpha.value = smooth(f, 1.66, 1.96);
    values.uShock.value = collision.pulse;
    values.uFlash.value = flash;

    if (light.current) {
      light.current.color.set(f > end - 1.35 ? '#ffd2a9' : f > 2.7 ? '#d4e8f4' : '#fff0d4');
      light.current.intensity = 3.5 + collision.pulse * 2.2 + flash * 4.0;
    }
  });

  return (
    <>
      <mesh ref={interior} frustumCulled={false} renderOrder={2}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <ambientLight intensity={0.18} />
      <directionalLight ref={light} position={[-4, 5, 3]} intensity={3.5} />
      <mesh ref={core} renderOrder={2.5}>
        <sphereGeometry args={[1, 96, 64]} />
        <meshStandardMaterial
          ref={coreMaterial}
          color="#56362d"
          map={cloud}
          bumpMap={lunar}
          bumpScale={0.004}
          emissive="#ff7034"
          emissiveIntensity={0.42}
          roughness={0.75}
          metalness={0.24}
          transparent
        />
      </mesh>
      <mesh ref={rock} geometry={geometry} renderOrder={3}>
        <meshStandardMaterial
          ref={rockMaterial}
          map={lunar}
          bumpMap={lunar}
          bumpScale={0.0017}
          color="#a39481"
          roughness={0.94}
          transparent
        />
      </mesh>
      <group ref={trailGroup} renderOrder={3.1}>
        <points geometry={trailGeo} frustumCulled={false}>
          <shaderMaterial
            ref={trailMat}
            uniforms={trailUniforms}
            vertexShader={trailVert}
            fragmentShader={trailFrag}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
      <mesh ref={shockRing} renderOrder={3.2}>
        <ringGeometry args={[0.72, 1.0, 48]} />
        <meshBasicMaterial
          ref={shockRingMat}
          color="#ffcb85"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={explosionSphere} renderOrder={3.4}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshBasicMaterial
          ref={explosionMat}
          color="#ffbe73"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <points ref={blastPoints} geometry={blastGeo} frustumCulled={false} renderOrder={3.5}>
        <shaderMaterial
          ref={blastMat}
          uniforms={blastUniforms}
          vertexShader={blastVert}
          fragmentShader={blastFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}
