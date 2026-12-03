import { lazy, Suspense } from 'react';
import { useExperienceStore } from '@/state/useExperienceStore';

const SpaceCanvas = lazy(() => import('./SpaceCanvas').then(module => ({ default: module.SpaceCanvas })));
export function SceneLayer() {
  const supported = useExperienceStore(s => s.webglSupported);
  const reduced = useExperienceStore(s => s.reducedMotion);
  return supported && !reduced ? <Suspense fallback={null}><SpaceCanvas /></Suspense> : null;
}
