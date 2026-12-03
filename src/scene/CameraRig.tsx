import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { experienceRefs } from '@/state/experienceRefs';
import { useExperienceStore } from '@/state/useExperienceStore';
import { centeredRadius, HOME_Z, layerCollisionPulse, rockAt, smooth } from './descent/trajectory';

export function CameraRig({ end }: { end: number }) {
  const reduced = useExperienceStore((s) => s.reducedMotion);
  const [rock, target] = useMemo(() => [new Vector3(), new Vector3()], []);

  useFrame(({ camera, size }) => {
    const flight = experienceRefs.flight;
    const aspect = size.width / size.height;
    const radius = centeredRadius(aspect);
    const mobile = size.width < 760;

    rockAt(rock, flight, end, radius, experienceRefs.heroPosition, experienceRefs.heroRadius);

    // 1. Zoom out when the rock is chosen out of the ring, then dive in behind it.
    const zoomOut = smooth(flight, 0.80, 1.14) * (1 - smooth(flight, 1.24, 1.76));
    const dive = smooth(flight, 1.28, 2.02);
    const aimBlend = smooth(flight, 1.05, 1.72);

    const collision = layerCollisionPulse(flight, end);
    const explodeShake = smooth(flight, end - 0.42, end - 0.20) * (1 - smooth(flight, end - 0.16, end - 0.02));
    const shakeAmp = reduced ? 0 : (collision.pulse * 0.016 + explodeShake * 0.042) * radius;
    const joltX = Math.sin(flight * 145.0) * shakeAmp;
    const joltY = Math.cos(flight * 190.0) * shakeAmp;

    // Slight recoil backward right as the core explosion detonates
    const recoil = explodeShake * radius * 0.35;

    const wideDistance = HOME_Z + (mobile ? 12.5 : 11.5) * zoomOut;
    const closeDistance = radius * (mobile ? 0.91 : 0.57);
    const distance = wideDistance * Math.pow(closeDistance / wideDistance, dive) + recoil;

    // Dynamic lateral sway tracking the curving descent
    const bankX = Math.sin(Math.max(0, flight - 1.4) * 1.4) * radius * 0.035 * dive;

    camera.position.set(
      rock.x * aimBlend + radius * 0.055 * dive + bankX + joltX,
      rock.y * aimBlend + radius * 0.046 * dive + joltY,
      rock.z * aimBlend + distance
    );

    target.set(
      (rock.x - radius * (mobile ? 0 : 0.028 * aspect) * dive) * aimBlend + joltX * 0.4,
      (rock.y - radius * (mobile ? 0.053 : 0.004) * dive) * aimBlend + joltY * 0.4,
      rock.z * aimBlend
    );

    camera.lookAt(target);
  }, -2);

  return null;
}
