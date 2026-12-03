# 3D Rendering Research, Shaders & Animation Specifications

This specification defines the technical implementation blueprint for every interactive stage of the portfolio.

---

## 1. Animation Ownership Boundaries

To avoid conflicting motion loops and bundle bloat:
- **Three.js / R3F `useFrame`:** Continuous orbital rotation, shader uniform smoothing (`uTime`, `uCursorUv`, `uRevealStrength`, `uDispersion`), camera damping, particle drift.
- **GSAP + ScrollTrigger (via `useGSAP`):** Choreographed intro sequence, scroll-linked camera/planet transitions, staggered word-by-word text emergence, orbital diagram scroll progress.
- **Motion (`motion/react`):** Declarative UI state transitions (`AnimatePresence` for `WarpTransition`, project hover preview popover, `ProjectDetailView` mount/unmount).
- **Rule:** Never drive the same property on the same DOM or 3D object with both GSAP and Motion simultaneously.

---

## 2. Hero: Planetary Entrance & Interactive Shader

### Sequence (State Machine: `loading` -> `hero-entrance` -> `hero-ready`)
1. **Void Initialization (`0.0s - 0.6s`):** Dark space canvas (`#03050a`), `Starfield` gently drifting, subtle atmospheric particle haze.
2. **Sphere Formation (`0.6s - 1.6s`):** Central planet scales/fades in at world origin `[0, 0, 0]` (shader `uFormationProgress` from `0 -> 1`).
3. **Ring Assembly (`1.4s - 2.4s`):** `RingSystem` shader uniform `uAssemblyProgress` animates `0 -> 1`, assembling concentric ring bands and `RingDispersion` dust particles while the planet rotates slowly.
4. **Viewport Composition Shift (`2.4s - 3.4s`):**
   - Planet group translates right and scales up so ~50% of the sphere extends past the right viewport edge on desktop (`>= 1024px`).
   - On mobile (`< 768px`), shift planet slightly upward or lower-right behind text with reduced scale so hero copy remains legible.
   - Left column (`HeroSection`: owner name, role, intro, primary work anchor) reveals cleanly once the shift settles (`phase = 'hero-ready'`).

### Cursor-Reactive Localized Earth Transformation (Zero Geometry Regeneration)
- **Mechanism:** Single `SphereGeometry` + single `THREE.ShaderMaterial` (`src/shaders/planet/planet.vert.glsl`, `planet.frag.glsl`).
- **Pointer Tracking:** R3F `onPointerMove` provides `event.uv` directly from the raycast intersection. Store `event.uv` in `experienceRefs.heroCursorUv` (`THREE.Vector2`) and set `experienceRefs.isHeroPlanetHovered = true`.
- **Smooth Decay:** Inside `useFrame`, lerp `experienceRefs.heroTerraIntensity` toward `1.0` when hovered and `0.0` on pointer out. Never call React `setState` inside `useFrame`.
- **Wrap-Safe Spherical Mask:** In `planet.frag.glsl`, compute seam-safe horizontal UV wrap distance (`dx = min(abs(vUv.x - uCursorUv.x), 1.0 - abs(vUv.x - uCursorUv.x))`) + FBM noise perturbation so the green landmass & blue ocean reveal has an organic atmospheric edge, not a harsh circle or UV seam tear.
- **Texture Layering Upgrade (Phase 2):** Pass pre-loaded `uDayMap` (NASA Blue Marble / Solar System Scope) and `uNormalMap` uniforms alongside procedural noise fallback so the revealed patch renders authentic continents, oceans, specular water glints, and cloud wisps.
- **Ring Dispersion:** Hovering planet or rings smoothly drives `uDispersion` (`0 -> 1`) in `rings.vert.glsl` + radial expansion in `RingDispersion.tsx`.

---

## 3. Scroll Section: "Beyond the Atmosphere"

- **Copy:**
  - Headline: `NOT JUST ANOTHER DEVELOPER.`
  - Subheadline: `Building things at the intersection of technology, curiosity and imagination.`
  - Motto: `"Curiosity is the fuel. Creation is the destination."`
- **Motion Spec:**
  - Scrubbed or threshold-triggered GSAP ScrollTrigger timeline revealing words/tokens from darkness (`opacity: 0.08` -> `1.0` with subtle `y` / blur settle) inside `ManifestoSection`.
  - Simultaneously, `CameraRig` pulls back/downward from the Hero planet toward deep-space orbital altitude via `experienceRefs.scrollProgress`.
  - Under `prefers-reduced-motion`, render all text at full opacity immediately.

---

## 4. Projects: Hybrid Solar System Showcase

- **3D Layer (`SolarSystem.tsx`):**
  - Central subtle sun/core + orbiting `OrbitPlanet` nodes (one per `ProjectSpec` in `portfolio.schema.ts`) + 1-draw-call instanced `AsteroidBelt`.
  - Each planet displays a crisp HTML label (`<Html>` from `@react-three/drei` or projected screen-space overlay) showing project name & category.
- **Hover Telemetry:**
  - Hovering an `OrbitPlanet` updates `hoveredProjectSlug` in Zustand and pauses/slows that planet's orbital speed smoothly, displaying a compact floating preview card (title, category, tech stack tags, prompt to inspect).
- **Click -> Portal / Warp Transition -> Project Detail View:**
  - Clicking an orbiting planet sets `phase = 'warping'`, tweens `experienceRefs.warpProgress` (`0 -> 1`) while zooming the camera + stretching starfield streaks (`Starfield` vertex velocity uniform), then sets `activeProjectSlug` and `phase = 'project-detail'`.
  - `ProjectDetailView` renders full case study details: screenshots, architecture/process description, tech stack, GitHub link, Live Demo link, and "Return to Orbit" button + `Escape` key handler.
- **Accessible Fallback:** `ProjectsSection` renders an accessible keyboard-navigable project index synced with the same Zustand store so mobile, screen-reader, and WebGL-disabled users have full feature parity.

---

## 5. Philosophy & Footer

- **Philosophy Section:**
  - Headline: `THE UNIVERSE IS TOO BIG TO STOP EXPLORING.`
  - Four pillars from `PORTFOLIO_CONTENT_SHELL.philosophy.pillars`.
  - Paired with a lightweight scroll-scrubbed orbital SVG path or mini WebGL orbital diagram.
- **Footer:**
  - Owner identity + verified social links (GitHub, LinkedIn, Email).
  - Smooth "Back to Top" action (using Lenis `scrollTo(0)` when active, native scroll otherwise).
  - Subtle `AudioToggle` button (Web Audio API `GainNode` ramp, **never autoplays**).
