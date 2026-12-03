import { useEffect } from 'react';
import { useExperienceStore } from '@/state/useExperienceStore';

/**
 * Syncs OS-level `prefers-reduced-motion` media query with the global experience store.
 */
export function useReducedMotion(): boolean {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [setReducedMotion]);

  return reducedMotion;
}
