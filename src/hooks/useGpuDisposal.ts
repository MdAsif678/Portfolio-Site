import { useEffect } from 'react';
import type * as THREE from 'three';

type DisposableResource =
  | THREE.BufferGeometry
  | THREE.Material
  | THREE.Texture
  | { dispose: () => void };

/**
 * Deterministic GPU resource disposal hook for custom geometries, ShaderMaterials,
 * and manually created textures upon component unmount.
 */
export function useGpuDisposal(resources: readonly (DisposableResource | null | undefined)[]): void {
  useEffect(() => {
    return () => {
      for (const resource of resources) {
        resource?.dispose();
      }
    };
    // Intentionally dispose on unmount or explicit resource identity change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resources);
}
