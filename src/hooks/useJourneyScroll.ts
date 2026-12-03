import { useLayoutEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experienceRefs } from '@/state/experienceRefs';

export function useJourneyScroll() {
  useLayoutEffect(() => {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-flight-stop]'));
    const finale = document.querySelector<HTMLElement>('.singularity')!;
    const root = document.documentElement;
    let positions: number[] = [];
    function readLayout() {
      positions = chapters.map(el => el.getBoundingClientRect().top + window.scrollY);
    }
    function update() {
      const y = window.scrollY;
      const last = positions.length - 1;
      const top = positions[last];
      let index = 0;
      while (index < last && y >= positions[index + 1]) index++;
      const fraction = (y - positions[index]) / Math.max(1, (positions[index + 1] ?? top + innerHeight) - positions[index]);
      experienceRefs.flight = Math.max(0, index + fraction);
      if (y > 16) experienceRefs.skipEntrance = true;
      const ending = Math.max(0, Math.min(1, (y - top) / Math.max(1, finale.offsetHeight - 1.4 * innerHeight)));
      root.style.setProperty('--disk-zoom', String(1 + 10 * (1 - Math.min(1, ending / 0.68)) ** 3));
      root.style.setProperty('--disk-alpha', String(Math.max(0, Math.min(1, (ending - 0.045) / 0.24))));
      const pull = Math.max(0, (ending - 0.76) / 0.24);
      experienceRefs.corePull = pull;
      root.style.setProperty('--infall-scale', String(1 - 0.975 * pull * pull));
      root.style.setProperty('--infall-turn', String(pull * 20) + 'deg');
      root.toggleAttribute('data-core-active', y >= top - 2);
      root.toggleAttribute('data-footer', finale.getBoundingClientRect().bottom - innerHeight < 48);
      root.toggleAttribute('data-impact', y >= top - innerHeight * 0.06 && ending < 0.16);
    }
    readLayout();
    update();
    const hashTarget = location.hash && document.getElementById(location.hash.slice(1));
    const frame = requestAnimationFrame(() => { if (hashTarget) hashTarget.scrollIntoView(); });
    const trigger = ScrollTrigger.create({ onUpdate: update, onRefresh: () => { readLayout(); update(); } });
    const observer = new ResizeObserver(() => { readLayout(); update(); });
    chapters.forEach(el => observer.observe(el));
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      root.removeAttribute('data-core-active'); root.removeAttribute('data-footer');
      trigger.kill(); observer.disconnect(); window.removeEventListener('scroll', update);
      root.removeAttribute('data-impact');
    };
  }, []);
}
