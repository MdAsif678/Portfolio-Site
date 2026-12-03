import { create } from 'zustand';

export type ExperiencePhase =
  | 'loading'
  | 'hero-entrance'
  | 'hero-ready'
  | 'exploring'
  | 'warping'
  | 'project-detail';

export type QualityTier = 'high' | 'medium' | 'low';

interface ExperienceState {
  phase: ExperiencePhase;
  activeProjectSlug: string | null;
  hoveredProjectSlug: string | null;
  audioEnabled: boolean;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  webglSupported: boolean | null;

  setPhase: (phase: ExperiencePhase) => void;
  setActiveProjectSlug: (slug: string | null) => void;
  setHoveredProjectSlug: (slug: string | null) => void;
  setAudioEnabled: (enabled: boolean) => void;
  toggleAudio: () => void;
  setQualityTier: (tier: QualityTier) => void;
  setReducedMotion: (reduced: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  phase: 'loading',
  activeProjectSlug: null,
  hoveredProjectSlug: null,
  // Audio MUST always start disabled; user opt-in only.
  audioEnabled: false,
  qualityTier: 'high',
  reducedMotion: false,
  webglSupported: null,

  setPhase: (phase) => set({ phase }),
  setActiveProjectSlug: (activeProjectSlug) => set({ activeProjectSlug }),
  setHoveredProjectSlug: (hoveredProjectSlug) => set({ hoveredProjectSlug }),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
}));
