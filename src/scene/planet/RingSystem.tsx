import type * as THREE from 'three';
import { RingDispersion } from '@/scene/particles/RingDispersion';

/**
 * Equatorial container for Saturn's 3D asteroid ring belt (no flat ring outline mesh).
 */
export function RingSystem({ profile: _profile }: { profile: THREE.Texture }) {
  return (
    <group rotation-x={-Math.PI / 2}>
      <RingDispersion />
    </group>
  );
}
