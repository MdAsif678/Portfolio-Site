import { useEffect, useState } from 'react';
import { experienceRefs } from '@/state/experienceRefs';
import { useExperienceStore } from '@/state/useExperienceStore';
import type { HeroIdentity } from '@/data/portfolio.schema';

export function HeroSection({ identity }: { identity: HeroIdentity }) {
  const supported = useExperienceStore(state => state.webglSupported);
  const reduced = useExperienceStore(s => s.reducedMotion);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const done = () => setFinished(true);
    const skipOnScroll = () => { if (window.scrollY > 16) done(); };
    window.addEventListener('astra:arrived', done);
    window.addEventListener('scroll', skipOnScroll, { passive: true });
    const timer = window.setTimeout(() => { experienceRefs.skipEntrance = true; done(); }, 8000);
    if (location.hash || window.scrollY > 16) { experienceRefs.skipEntrance = true; done(); }
    return () => { clearTimeout(timer); window.removeEventListener('astra:arrived', done); window.removeEventListener('scroll', skipOnScroll); };
  }, []);
  const loading = !finished && supported !== false && !reduced;
  return <section data-flight-stop data-arriving={loading || undefined} id="hero"  className={supported === false ? 'hero static-hero' : 'hero'} aria-labelledby="intro-title">
    <div className="sky" aria-hidden="true" />
    <div className="planet-poster" aria-hidden="true" />
    {loading && <button className="skip-arrival" onClick={() => {
      experienceRefs.skipEntrance = true; setFinished(true);
    }}>Skip intro ↗</button>}
    <div className="hero-copy">
      <p className="eyebrow">{[identity.name, identity.role ?? 'Developer portfolio'].filter(Boolean).join(' / ')}</p>
      <h1 id="intro-title">Curiosity<br /><span>in orbit.</span></h1>
      <p className="intro">{identity.intro ?? 'Exploring the space between code, design, and the things I haven’t built yet.'}</p>
      <div className="hero-actions">
        <a className="solid-link" href="#projects">Explore projects <span aria-hidden="true">↗</span></a>
        <a className="text-link" href="#philosophy">Get in touch <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <div className="hero-foot">
      <a className="scroll-link" href="#manifesto"><span aria-hidden="true">↓</span>Scroll to explore</a>
      <div className="figure-caption"><i aria-hidden="true" /><span>Saturn study</span><button className="drag-hint" aria-label="Rotate Saturn" title="Rotate Saturn" onClick={() => window.dispatchEvent(new Event('astra:rotate'))}>Drag to rotate</button></div>
    </div>
  </section>;
}
