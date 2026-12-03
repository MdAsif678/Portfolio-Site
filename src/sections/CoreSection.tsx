import { useEffect, useRef, useState } from 'react';
import { InfallDust } from './InfallDust';
import { useExperienceStore } from '@/state/useExperienceStore';

export function CoreSection() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useExperienceStore(s => s.reducedMotion);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '160px' });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const el = video.current;
    if (!el || reduced || !near) return;
    el.playbackRate = 0.65;
    const sync = () => { if (document.hidden) el.pause(); else void el.play().catch(() => {}); };
    sync(); document.addEventListener('visibilitychange', sync);
    return () => { document.removeEventListener('visibilitychange', sync); el.pause(); };
  }, [near, reduced]);
  return <section id="core" className="singularity" data-flight-stop ref={section} aria-label="From the core to a black hole">
    <div className="horizon-frame"><div className="accretion-system">
      <div className="infall-sky" />
      <div className="disk-image"><img src="/media/accretion.webp" loading="lazy" alt="Light bends over the shadow of a black hole, revealing the far side of its accretion disk." />
        {near && !reduced && <video ref={video} src="/media/accretion.webm" muted playsInline loop aria-hidden="true" />}
      </div>
      {near && !reduced && <InfallDust />}
    </div></div>
  </section>;
}
