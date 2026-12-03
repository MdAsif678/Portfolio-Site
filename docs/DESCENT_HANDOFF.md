# Astra descent implementation plan

## Creative decision

Keep Saturn as the continuous subject. The existing globe, the ring fragment and the imagined journey into its layers all belong to the same body. The jump from the core to a black hole is a cinematic match cut. NASA’s black-hole visualization provides the final image. The interior is an artistic interpretation.

## Shot list and implementation order

1. **Arrival.** Show a point of light while local assets load. Grow the textured globe at the center. Reveal the ring by azimuth through a full revolution, then move the assembled planet into the existing right-hand hero composition. Reduced motion, deep links and skipping go directly to usable content. Remove the heading dash at the CSS source and refresh any visible labels.
2. **Release.** Keep one persistent R3F stage behind the HTML chapters. As the hero leaves, bring Saturn to center. Place an irregular rock in its ring plane, detach it and move the perspective camera with it toward the cloud tops.
3. **Project descent.** Map one document chapter to each layer. Use the same measured scroll position for camera, material transitions and rock position so reversing the scroll retraces the shot. Each project has an accessible heading, case study and direct repository link.
4. **Impact and reveal.** Land the rock at the core, clear the frame to black, then pull back from the central shadow into a slowly rotating accretion disk. Draw surrounding matter inward before the opaque contact footer rises over the stage.
5. **Verification.** Inspect each shot on desktop and mobile. Check reverse scrolling, deep links, keyboard controls, project dialog dismissal, reduced motion, disabled WebGL, build output and browser errors.

## Project sequence and source of truth

| Layer | Project | Repository |
| --- | --- | --- |
| Upper clouds | Air Forecast | https://github.com/MdAsif678/Air-Forecast-Model |
| Molecular hydrogen | TrustLens | https://github.com/MdAsif678/Hackmatrix_Breaking_Bugs |
| Metallic hydrogen | A-Share | https://github.com/MdAsif678/A-Share |
| Deep interior | The Procurement Desk | https://github.com/MdAsif678/datasprint-procurement-desk |

Use repository descriptions and READMEs for project scope. Credit Team Breaking Bugs for TrustLens. The portfolio should render locally without a live GitHub API request.

## Handoff boundaries

- Content and project order belong in `src/data/portfolio.schema.ts`.
- Keep camera and environment progress outside React state. The DOM supplies the chapter positions, including on resize. Desktop and mobile share the story order.
- The existing planet and ring shaders own the entrance. The descent scene owns the rock, interiors and camera. The finale owns its local NASA media and visibility-based playback.
- Preserve the normal HTML reading order, project dialog, direct links, opt-in sound, static hero and a still finale for reduced motion.
- Use `npm run dev` to resume locally. Run `npm run typecheck` and `npm run build` before reviewing the production preview.

## Implemented sequence

[Rendered storyboard](./descent-storyboard.webp)

| Area | Implementation | How to continue |
| --- | --- | --- |
| Scroll coordinates | `src/hooks/useJourneyScroll.ts` | The hook measures elements marked `data-flight-stop` on layout and resize. Flight 0 is the hero, 1 is the release and 2 is the first project. |
| Entrance and rings | `src/scene/planet/HeroPlanet.tsx`, `RingSystem.tsx` and `src/shaders/rings/rings.frag.glsl` | Adjust grow, sweep and translation times in the hero. Write animated uniforms to the mounted material. The surface shadow uses the same angular sweep as the ring. |
| Flight path | `src/scene/descent/trajectory.ts`, `src/scene/CameraRig.tsx` | The fragment and camera share the tilted ring release point, cloud entry and core contact coordinates. Camera distance and aim adapt to portrait screens. |
| Interior art | `src/scene/descent/Descent.tsx`, `Interior.frag.glsl` | The four current materials are composed from a gas-giant texture. Adding a fifth layer requires a new material transition and fallback colour as well as a project entry. |
| Project chapters | `src/sections/ProjectsSection.tsx`, `ProjectDetailView.tsx` | The current anchors are `#air-forecast`, `#trustlens`, `#a-share` and `#procurement-desk`. Each also works as a direct entry point. |
| Finale and footer | `src/sections/CoreSection.tsx`, `InfallDust.tsx`, `src/styles/index.css` | The stationary NASA movie supplies disk rotation. Scroll controls pullback, the foreground infall and footer overlap. Reduced motion uses the still. |
| Provenance | `docs/ASSET_LICENSE_REGISTER.md` | The register identifies derived maps, the NASA visualization and the team-owned TrustLens screenshot. |

## Verification checkpoint

The production build and TypeScript check passed. Chromium rendered the full journey using software WebGL. Desktop and mobile-sized checks covered the centered, partially assembled ring, final hero, four materials, core blackout, playing accretion disk, footer overlap and scrolling back up. The rendered storyboard shows those checkpoints.

Direct loading at `#trustlens`, keyboard opening and dismissal of all four dialogs, focus restoration, all repository URL targets and horizontal overflow were checked in mobile-sized, reduced-motion and WebGL-disabled browser contexts. The media playback check observed the video clock advancing. Physical-device GPU performance remains unmeasured.
