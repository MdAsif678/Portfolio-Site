import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function ManifestoSection({ headline, subheadline, motto }: { headline: string; subheadline: string; motto: string }) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.about-title span', { y: 18, opacity: 0.55, stagger: 0.08,
        scrollTrigger: { trigger: section.current, start: 'top 95%', end: 'center 75%', scrub: true } });
    }, section);
    return () => media.revert();
  }, []);
  return <section data-flight-stop className="chapter about" id="manifesto" ref={section}>
    <p className="eyebrow">About</p>
    <div><h2 className="about-title">{headline.split(' ').map((word, i) => <span key={i}>{word} </span>)}</h2>
      <div className="body-columns"><p>{subheadline}</p><p>{motto}</p></div>
    </div>
  </section>;
}
