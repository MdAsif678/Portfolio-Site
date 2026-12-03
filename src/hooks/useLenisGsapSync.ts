import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experienceRefs } from '@/state/experienceRefs';
import { useExperienceStore } from '@/state/useExperienceStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Bridges Lenis smooth scrolling with GSAP ScrollTrigger and writes normalized
 * scroll progress into `experienceRefs.scrollProgress` without React re-renders.
 *
 * Automatically disables Lenis when `reducedMotion` is enabled or when a
 * project detail overlay locks page scrolling.
 */
export function useLenisGsapSync(): void {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const activeProjectSlug = useExperienceStore((s) => s.activeProjectSlug);

  useEffect(() => {
    if (reducedMotion || activeProjectSlug !== null) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    const onScroll = ({ progress }: { progress: number }) => {
      experienceRefs.scrollProgress = progress;
      ScrollTrigger.update();
    };

    lenis.on('scroll', onScroll);

    const tick = (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
    };
  }, [reducedMotion, activeProjectSlug]);
}
