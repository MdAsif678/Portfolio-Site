# Performance & Accessibility Standards

The site must remain fast, legible, and navigable on mid-tier laptops, mobile devices, and assistive technologies.

---

## 1. Performance Budgets & GPU Discipline

| Metric / Resource | Target Budget | Strategy |
| :--- | :--- | :--- |
| Initial JS Bundle (gzipped) | `< 350 KB` main + split Three vendor chunk | `vite.config.ts` splits `vendor-three` and `vendor-motion-scroll`; lazy-load `ProjectDetailView` media |
| Active Draw Calls | `< 35` per frame | Merge static meshes; use `InstancedMesh` for `AsteroidBelt` (1 draw call) and `Points` for `Starfield` & `RingDispersion` |
| Texture Resolution | Max `2048x1024` desktop / `1024x512` mobile | Compressed WebP or KTX2/Basis Universal; mipmaps enabled; never load 8K/16K textures |
| Geometry Complexity | Hero sphere `<= 64x64` segs (`32x32` low tier) | Adaptive segment counts & particle counts driven by `useQualityTier` |
| Pixel Ratio (`dpr`) | `[1, 2]` high, `[1, 1.5]` medium, `1` low | Clamped via `SpaceCanvas.tsx` `DPR_BY_TIER` |
| Frame Pacing | `60 fps` desktop, `>= 30 fps` low-end mobile | Zero React `setState` inside `useFrame`; zero object allocation inside `useFrame`; transient updates via `experienceRefs` |

### GPU Resource Lifecycle
- Every custom `BufferGeometry`, `ShaderMaterial`, and `Texture` created inside `useMemo` **must** pass through `useGpuDisposal` (or explicit `.dispose()` on unmount).
- When `ProjectDetailView` covers the viewport (`activeProjectSlug !== null`), pause background 3D heavy loops or drop canvas frameloop overhead if needed.
- Add a rolling frame-time monitor in Phase 2 (`useFrame` delta average over 60 frames) that downgrades `qualityTier` (`high -> medium -> low`) if sustained FPS drops below `45 fps`.

---

## 2. Responsive Behavior & Mobile Fallbacks

- **Viewport Units:** Use `100dvh` (`min-h-dvh`, `h-dvh`) to avoid mobile URL-bar jump bugs.
- **Responsive 3D Framing:** Adjust `HeroPlanet` position/scale and `CameraRig` FOV dynamically based on aspect ratio (`viewport.width / viewport.height`) so the planet never obscures hero text on portrait phones (`< 768px`).
- **Touch Interaction:** On touch devices where hover isn't persistent, allow tap-to-pulse the terraforming shader briefly on the Hero planet and tap-to-preview -> second-tap (or explicit CTA button) to warp into a project.
- **WebGL Unavailable / Context Loss Fallback:** `SpaceCanvas` wraps `<Canvas>` in `WebGLErrorBoundary` and checks `webglSupported`, falling back cleanly to `StaticSpaceFallback` so all portfolio content remains 100% usable.

---

## 3. Accessibility (WCAG 2.2 AA)

- **Reduced Motion (`prefers-reduced-motion: reduce`):**
  - `useReducedMotion` detects OS preference.
  - Disables Lenis inertia smoothing, halts continuous planet/starfield rotation, skips warp tunnel zoom animation, and snaps GSAP ScrollTrigger reveals to final legible state.
- **Keyboard Navigation:**
  - Skip-to-content link at the top of `App.tsx`.
  - Visible `:focus-visible` outlines (`2px solid #38bdf8`).
  - `ProjectsSection` renders keyboard-focusable buttons/cards in semantic order alongside the 3D Solar System so keyboard-only and screen-reader users can inspect every project.
  - `Escape` key closes `ProjectDetailView` and returns focus cleanly to the triggering project button.
- **Touch Targets & Contrast:**
  - Minimum `44x44px` (`min-h-11 min-w-11`) interactive hit targets on buttons, links, and `AudioToggle`.
  - Maintain `>= 4.5:1` contrast for body copy over dark backgrounds (add subtle backdrop scrim behind text overlapping 3D geometry).
- **Audio Opt-In:**
  - `audioEnabled` defaults to `false`. Audio assets are never fetched or played until explicit user interaction with `AudioToggle`, which exposes `aria-pressed` and descriptive `aria-label`.
