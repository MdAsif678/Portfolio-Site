import { useEffect } from 'react';
import { useExperienceStore, type QualityTier } from '@/state/useExperienceStore';

/**
 * Evaluates device hardware concurrency, memory, viewport width, and WebGL support
 * to assign an initial adaptive rendering quality tier (`high` | `medium` | `low`).
 *
 * Astra can extend this with runtime FPS monitoring (e.g., rolling frame delta window)
 * to step down quality automatically if sustained FPS drops below 45fps.
 */
export function useQualityTier(): QualityTier {
  const qualityTier = useExperienceStore((s) => s.qualityTier);
  const setQualityTier = useExperienceStore((s) => s.setQualityTier);
  const setWebglSupported = useExperienceStore((s) => s.setWebglSupported);

  useEffect(() => {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2', { powerPreference: 'high-performance' });

    if (!gl) {
      setWebglSupported(false);
      setQualityTier('low');
      return;
    }

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    setWebglSupported(true);

    const cores = navigator.hardwareConcurrency ?? 4;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const isNarrowViewport = window.innerWidth < 768;

    if (cores <= 2 || deviceMemory <= 2) {
      setQualityTier('low');
    } else if (isNarrowViewport || cores <= 4 || deviceMemory <= 4) {
      setQualityTier('medium');
    } else {
      setQualityTier('high');
    }
  }, [setQualityTier, setWebglSupported]);

  return qualityTier;
}
