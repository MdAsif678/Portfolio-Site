import { MathUtils, Vector3 } from 'three';
import { axialTilt } from '../planet/materials';

// World-space path in units of the centered planet's radius.
export const release = new Vector3(1.42, 0, 1.11).applyEuler(axialTilt);
const cloudTop = new Vector3(0.30, -0.06, 0.95);
const core = new Vector3(0.01, -0.015, 0.105);

export const smooth = MathUtils.smootherstep;
export const HOME_Z = 22;
export const worldHeight = 2 * HOME_Z * Math.tan(MathUtils.degToRad(6.5));

export function centeredRadius(aspect: number) {
  return worldHeight * Math.min(aspect * 0.18, 0.19);
}

/**
 * Computes a deterministic [0..1] collision pulse whenever the diving rock
 * punches through atmospheric entry (~1.72) or any project layer boundary (2, 3, 4, 5).
 */
export function layerCollisionPulse(flight: number, end: number): {
  pulse: number;
  age: number;
  boundaryIndex: number;
} {
  if (flight < 1.55 || flight > end - 0.45) {
    return { pulse: 0, age: 0, boundaryIndex: -1 };
  }

  const hits = [1.74, 2.04, 3.02, 4.02, 5.02];
  let bestPulse = 0;
  let bestAge = 0;
  let bestIdx = -1;

  for (let i = 0; i < hits.length; i++) {
    const dt = flight - hits[i];
    if (dt >= -0.06 && dt <= 0.34) {
      const normalized = (dt + 0.06) / 0.40;
      const p = Math.sin(normalized * Math.PI);
      const sharp = p * p;
      if (sharp > bestPulse) {
        bestPulse = sharp;
        bestAge = MathUtils.clamp(normalized, 0, 1);
        bestIdx = i;
      }
    }
  }

  return { pulse: bestPulse, age: bestAge, boundaryIndex: bestIdx };
}

/**
 * Computes the falling rock's kinetic path across the journey:
 * - flight <= 0.88: rests inside Saturn's ring
 * - 0.88..1.18: lifts out of the ring plane when selected
 * - 1.18..1.94: high-arc accelerating dive toward Saturn's cloud tops
 * - 1.94..end: turbulent multi-layer plunge toward the core
 */
export function rockAt(
  out: Vector3,
  flight: number,
  end: number,
  centeredRad: number,
  heroPosition?: Vector3,
  heroRadius?: number
) {
  if (flight <= 0.88 && heroPosition && heroRadius !== undefined) {
    return out.copy(release).multiplyScalar(heroRadius).add(heroPosition);
  }

  if (flight <= 1.18) {
    const lift = smooth(flight, 0.88, 1.18);
    out.copy(release);
    out.y += 0.095 * lift;
    out.z += 0.06 * lift;
    return out.multiplyScalar(centeredRad);
  }

  if (flight <= 1.94) {
    const t = smooth(flight, 1.18, 1.94);
    const accel = Math.pow(t, 1.28);
    out.copy(release);
    out.y += 0.095 * (1 - t);
    out.z += 0.06 * (1 - t);
    out.lerp(cloudTop, accel);
    out.y += 0.14 * Math.sin(t * Math.PI);
    out.x += 0.045 * Math.sin(t * Math.PI * 1.5);
    return out.multiplyScalar(centeredRad);
  }

  const t = MathUtils.clamp((flight - 1.94) / (end - 1.94), 0, 1);
  const plunge = Math.pow(t, 1.12);
  out.lerpVectors(cloudTop, core, plunge);
  // Kinetic lateral/vertical weave through dense gas & metallic layers
  out.x += 0.11 * Math.sin(t * Math.PI * 3.0) * (1 - t * 0.7);
  out.y += 0.055 * Math.cos(t * Math.PI * 4.0) * (1 - t * 0.8);
  return out.multiplyScalar(centeredRad);
}
