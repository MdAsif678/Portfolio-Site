# ASTRA HANDOFF — Space-Themed 3D Developer Portfolio

This document summarizes the live portfolio architecture, verified implementation, installed skills, and reference documents. For the shot-by-shot Saturn descent storyboard and checkpoints, see **[docs/DESCENT_HANDOFF.md](docs/DESCENT_HANDOFF.md)** and **[docs/descent-storyboard.webp](docs/descent-storyboard.webp)**.

---

## 1. Implemented Experience Overview

The portfolio follows a continuous single-camera spatial narrative centered on **Saturn**:

1. **Arrival (`HeroSection`, `HeroPlanet`, `RingSystem`):** Opens on a dark starfield point of light, grows the textured Saturn sphere centered, sweeps the radial rings and matching equatorial surface shadow through a full revolution, then shifts Saturn to the right edge alongside hero typography (`Curiosity in orbit.`). Includes skip-intro, scroll-skip, interactive drag rotation, and a localized cursor-driven Earth shader reveal.
2. **Release (`ManifestoSection`, `useJourneyScroll`, `CameraRig`):** As scrolling begins, Saturn returns toward center while an irregular ring fragment detaches along `trajectory.ts` toward Saturn's cloud tops.
3. **Interior Descent (`ProjectsSection`, `Descent`, `Interior.frag.glsl`):** Four scroll-measured project chapters map to four procedural/texture-advected interior layers (`Upper clouds` -> `Air Forecast`, `Molecular hydrogen` -> `TrustLens`, `Metallic hydrogen` -> `A-Share`, `Deep interior` -> `The Procurement Desk`). Each chapter has an accessible case study `<dialog>` (`ProjectDetailView`) and direct repository link.
4. **Core Impact & Finale (`CoreSection`, `InfallDust`, `PhilosophySection`, `FooterSection`):** The rock impacts Saturn's core, fades through blackout into NASA's SVS 13326 black-hole accretion disk with foreground `InfallDust` canvas orbits, then transitions into the light-toned contact sheet (`What shall we build?`) and footer with attribution and opt-in Web Audio synthesis (`AudioToggle`).

---

## 2. Verified Technical Stack

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.3.1` | UI & R3F host |
| `vite` | `^8.4.1` | Build tool & dev server (`vendor-react`, `vendor-three`, `vendor-motion-scroll` chunking) |
| `typescript` | `^5.9.3` | Strict static typing |
| `three` / `@types/three` | `^0.187.0` | Core WebGL engine |
| `@react-three/fiber` | `^9.8.2` | React 19 renderer for Three.js |
| `@react-three/drei` | `^10.7.9` | R3F ecosystem helpers |
| `vite-plugin-glsl` | `^1.6.4` | Imports `.glsl` shaders (`planet`, `rings`, `Interior.frag.glsl`) |
| `gsap` / `@gsap/react` | `^3.15.1` / `^2.1.2` | `ScrollTrigger` sync and `ManifestoSection` word-reveal choreography |
| `lenis` | `^1.3.30` | Smooth scrolling bridged via `gsap.ticker` (auto-disabled for `reducedMotion` or open `<dialog>`) |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Styling foundation + custom CSS choreography in `src/styles/index.css` |
| `zustand` | `^5.1.0` | Discrete experience state (`activeProjectSlug`, `audioEnabled`, `qualityTier`, `reducedMotion`, `webglSupported`) |

---

## 3. Current Project Architecture (`src/` & `public/`)

```text
src/
├── app/App.tsx                      # Root shell, hooks, Escape dialog close, landmarks
├── components/
│   ├── AudioToggle.tsx              # Opt-in Web Audio API triad drone (starts muted)
│   └── Navigation.tsx               # Fixed top nav with scroll-linked active section & footer theme shift
├── data/
│   ├── portfolio.schema.ts          # Mohammed Asif Ali identity, 4 projects, manifesto, philosophy, socials
│   └── assets.manifest.ts           # Typed mirror of local textures, NASA simulation, Geist font & screenshot
├── hooks/
│   ├── useGpuDisposal.ts            # Deterministic `.dispose()` cleanup on unmount
│   ├── useJourneyScroll.ts          # Measures `[data-flight-stop]` chapters -> `experienceRefs.flight` & CSS vars
│   ├── useLenisGsapSync.ts          # Lenis <-> GSAP ScrollTrigger bridge
│   ├── useQualityTier.ts            # WebGL support & hardware tier (`high` | `medium` | `low`)
│   └── useReducedMotion.ts          # Syncs OS `prefers-reduced-motion`
├── scene/
│   ├── SceneLayer.tsx               # Lazy-loads SpaceCanvas only when WebGL is supported & motion allowed
│   ├── SpaceCanvas.tsx              # Persistent R3F <Canvas> + CanvasBoundary + Intersection/tab frameloop pause
│   ├── CameraRig.tsx                # Camera path coupled to `trajectory.ts` and `experienceRefs.flight`
│   ├── descent/
│   │   ├── Descent.tsx              # Ring fragment rock, core sphere & fullscreen interior shader plane
│   │   ├── Interior.frag.glsl       # Advected 4-layer gas-giant interior shader
│   │   └── trajectory.ts            # Shared release -> cloudTop -> core coordinates & aspect sizing
│   ├── particles/
│   │   ├── Starfield.tsx            # Quality-bounded seeded starfield
│   │   └── RingDispersion.tsx       # Ring hover dispersion particles
│   └── planet/
│       ├── HeroPlanet.tsx           # Saturn sphere, entrance/drag rotation, localized Earth cursor reveal
│       ├── RingSystem.tsx           # Radial ring shader + hover dispersion
│       └── materials.ts             # Axial tilt, sunlight vector, ring axis & limits
├── sections/
│   ├── HeroSection.tsx              # Hero copy, poster fallback, skip-intro & rotate controls
│   ├── ManifestoSection.tsx         # "Learning through making." GSAP word reveal
│   ├── ProjectsSection.tsx          # 4 scroll-stopped project layers + dialog & GitHub triggers
│   ├── ProjectDetailView.tsx        # Native `<dialog>` case study with focus restoration
│   ├── CoreSection.tsx              # Sticky NASA black-hole accretion WebM/WebP stage
│   ├── InfallDust.tsx               # 2D canvas foreground infall particles
│   ├── PhilosophySection.tsx        # Collaboration contact section
│   └── FooterSection.tsx            # Social links, AudioToggle, back-to-top, CC BY 4.0 & NASA credits
├── shaders/
│   ├── planet/                      # planet.vert.glsl, planet.frag.glsl (ring shadow + Earth cursor blend)
│   └── rings/                       # rings.vert.glsl, rings.frag.glsl (angular assembly + planet shadow)
├── state/
│   ├── experienceRefs.ts            # Mutable 60fps flight, corePull, entrance, assembly & hover refs
│   └── useExperienceStore.ts        # Reactive UI/accessibility/quality state
└── styles/index.css                 # Geist font-face, responsive layout, static/reduced-motion fallbacks
```

---

## 4. Installed Agent Skills (`.agents/skills/`)

Twelve curated skills are installed in `.agents/skills/` (tracked in [skills-lock.json](skills-lock.json)):

| Skill Name | Source Repository | Location | Purpose |
| :--- | :--- | :--- | :--- |
| `frontend-design` | `anthropics/skills` | `.agents/skills/frontend-design/SKILL.md` | Visual direction, typography, anti-template layout craft |
| `interaction-design` | `wshobson/agents` | `.agents/skills/interaction-design/SKILL.md` | Microinteractions, motion timing, feedback |
| `vercel-composition-patterns` | `vercel-labs/agent-skills` | `.agents/skills/vercel-composition-patterns/SKILL.md` | Scalable React 19 component composition |
| `threejs-react-three-fiber` | `CloudAI-X/threejs-skills` | `.agents/skills/threejs-react-three-fiber/SKILL.md` | R3F v9.8, Drei v10.7, Canvas, events, loaders |
| `r3f-best-practices` | `emalorenzo/three-agent-skills` | `.agents/skills/r3f-best-practices/SKILL.md` | Zero-re-render `useFrame`, Zustand selectors, disposal |
| `threejs-shaders` | `CloudAI-X/threejs-skills` | `.agents/skills/threejs-shaders/SKILL.md` | GLSL ES 3.00 uniforms, varyings, color-space chunks |
| `gsap-react` | `greensock/gsap-skills` | `.agents/skills/gsap-react/SKILL.md` | `useGSAP()` hook, scoped refs, cleanup |
| `gsap-scrolltrigger` | `greensock/gsap-skills` | `.agents/skills/gsap-scrolltrigger/SKILL.md` | ScrollTrigger scrubbing, pinning, `matchMedia()` |
| `responsive-design` | `wshobson/agents` | `.agents/skills/responsive-design/SKILL.md` | Fluid type, breakpoints, 44px touch targets |
| `performance` | `addyosmani/web-quality-skills` | `.agents/skills/performance/SKILL.md` | Asset budgets, Core Web Vitals, bundle checks |
| `accessibility` | `addyosmani/web-quality-skills` | `.agents/skills/accessibility/SKILL.md` | WCAG 2.2 AA, keyboard nav, ARIA, reduced motion |
| `playwright-cli` | `microsoft/playwright-cli` | `.agents/skills/playwright-cli/SKILL.md` | Cross-viewport browser verification |

---

## 5. Deep-Dive Reference Documents (`docs/`)

- **[docs/DESCENT_HANDOFF.md](docs/DESCENT_HANDOFF.md)** — Authoritative Saturn-descent shot list, chapter-to-project mapping, continuation notes, and verification checkpoints.
- **[docs/descent-storyboard.webp](docs/descent-storyboard.webp)** — 12-panel rendered storyboard from ring assembly through footer takeover.
- **[docs/ASSET_LICENSE_REGISTER.md](docs/ASSET_LICENSE_REGISTER.md)** — License & attribution register for Solar System Scope (CC BY 4.0), NASA SVS 13326 (Public Domain), Geist (SIL OFL), and Team Breaking Bugs' TrustLens screenshot.
- **[docs/DESIGN_REFERENCES.md](docs/DESIGN_REFERENCES.md)** — Creative studio & WebGL reference notes.
- **[docs/ANIMATION_AND_3D_SPECS.md](docs/ANIMATION_AND_3D_SPECS.md)** — Original Phase 1 technical animation specification.
- **[docs/PERFORMANCE_AND_ACCESSIBILITY.md](docs/PERFORMANCE_AND_ACCESSIBILITY.md)** — Rendering budgets, GPU disposal, mobile/WebGL fallbacks, and WCAG 2.2 AA standards.
