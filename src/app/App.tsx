import { useEffect } from 'react';
import { PORTFOLIO_CONTENT_SHELL } from '@/data/portfolio.schema';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useQualityTier } from '@/hooks/useQualityTier';
import { useLenisGsapSync } from '@/hooks/useLenisGsapSync';
import { useExperienceStore } from '@/state/useExperienceStore';
import { Navigation } from '@/components/Navigation';
import { SceneLayer } from '@/scene/SceneLayer';
import { CoreSection } from '@/sections/CoreSection';
import { useJourneyScroll } from '@/hooks/useJourneyScroll';
import { HeroSection } from '@/sections/HeroSection';
import { ManifestoSection } from '@/sections/ManifestoSection';
import { ProjectsSection } from '@/sections/ProjectsSection';
import { ProjectDetailView } from '@/sections/ProjectDetailView';
import { PhilosophySection } from '@/sections/PhilosophySection';
import { FooterSection } from '@/sections/FooterSection';

export function App() {
  useReducedMotion();
  useQualityTier();
  useLenisGsapSync();
  useJourneyScroll();

  const setActiveProjectSlug = useExperienceStore((s) => s.setActiveProjectSlug);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProjectSlug(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveProjectSlug]);

  const content = PORTFOLIO_CONTENT_SHELL;

  return (
    <div className="relative isolate min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-xs focus:text-white"
      >
        Skip to content
      </a>

      <SceneLayer />
      <Navigation />

      <main id="main-content" className="relative z-10">
        <div className="flight-content"><HeroSection identity={content.identity} />
        <ManifestoSection
          headline={content.manifesto.headline}
          subheadline={content.manifesto.subheadline}
          motto={content.manifesto.motto}
        />
        <ProjectsSection projects={content.projects} />
        </div><CoreSection />
      </main>

      <div className="contact-sheet"><PhilosophySection philosophy={content.philosophy} socials={content.socials} />
        <FooterSection ownerName={content.identity.name} socials={content.socials} /></div>
      <ProjectDetailView projects={content.projects} />
    </div>
  );
}
