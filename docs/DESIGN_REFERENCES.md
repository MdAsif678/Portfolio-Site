# Design Reference Collection & Visual Direction

This document synthesizes creative WebGL studio practices and space-themed showcase references to guide an **original** visual identity—never copying another site's layout, palette, or copy.

---

## 1. Leading Creative Studios & What Each Contributes

| Studio / Creator | URL | Key Patterns Observed | Direct Contribution to This Portfolio |
| :--- | :--- | :--- | :--- |
| **Lusion** | https://lusion.co | Sculptural 3D focal objects, fluid camera pacing, high-contrast dark palettes, organic shader surfaces | Hero planet surface tactility, Fresnel atmosphere glow, and seamless spatial transitions |
| **Active Theory** | https://www.activetheory.net | Real-time GPU particle choreography, dark futuristic HUD restraint, finite state machines across scenes | Ring particle dispersion behavior and strict state-machine orchestration (`loading` -> `hero` -> `solar` -> `warp`) |
| **Bruno Simon** | https://bruno-simon.com | Playful spatial exploration ("proof of work" through interaction rather than static resume grids) | Turning the project index into an interactive, tactile Solar System rather than a generic card grid |
| **14islands** | https://14islands.com | Typography-first spatial pairing: ultra-legible editorial HTML layered cleanly over subtle WebGL shaders | Left-column Hero introduction + "Beyond the Atmosphere" scroll typography paired cleanly over the 3D canvas |
| **Unseen Studio** | https://unseen.co | Purposeful camera rails, micro-typography discipline, restraint between bold 3D moments | Keeping UI chrome quiet so the Hero planet and Solar System remain the hero visual anchors |
| **Immersive Garden** | https://immersive-g.com | Cinematic lighting, depth-layered atmosphere, smooth scrubbed scroll choreography | Scroll-driven transition from planetary orbit into deep-space project space |
| **Resn** | https://resn.co.nz | Narrative pacing and unexpected interactive reveals on pointer/click events | Cursor-reactive localized Earth terraforming reveal and warp transition into project case studies |

---

## 2. Space & Orbital WebGL References

| Project | Platform | URL | Relevant Pattern |
| :--- | :--- | :--- | :--- |
| **MANGO IN SPACE 6.0** | Awwwards | https://www.awwwards.com/sites/mango-in-space-6-0 | Intergalactic page transitions and spatial scroll rhythm |
| **Solar Journey** (Julian Fella) | Awwwards | https://www.awwwards.com/sites/solar-journey | Clickable orbiting planets with readable spatial hierarchy |
| **Our Solar System** (Dimitris Soumis) | Awwwards | https://www.awwwards.com/sites/our-solar-system | Orbital inclination, planetary scale contrast, and metadata callouts |
| **Equinox** | Awwwards SOTD | https://www.awwwards.com/sites/equinox | Narrative scroll progression through deep-space atmosphere |

---

## 3. Synthesized Visual Identity Rules (Original Direction)

1. **Atmospheric Restraint Over Neon Cliché:** Avoid generic cyberpunk purple/acid-green gradients or cluttering every corner with sci-fi HUD brackets. Use deep cosmic void (`#03050a`), cool starlight (`#eef2ff`), subtle orbital hairlines, and reserve vivid color (`#38bdf8` atmosphere, `#34d399` landmass) strictly for the interactive Hero terraforming reveal and project worlds.
2. **Crisp HTML Typography Over WebGL Depth:** Render all copy, navigation, and accessible controls in semantic DOM layers rather than low-res 3D text textures, syncing visibility with GSAP ScrollTrigger.
3. **One Hero Focal Moment Per Viewport:**
   - **Hero:** Assembled planet shifted right (half bleeding off the right viewport edge on desktop) balancing clean editorial typography on the left.
   - **Manifesto:** Full-width dark-space typographic emergence (`NOT JUST ANOTHER DEVELOPER.`).
   - **Projects:** Hybrid Solar System (spatial orbital view + hover telemetry + warp transition to full case study + keyboard-accessible list parity).
   - **Philosophy & Footer:** Calm orbital diagram paired with grounded principles and an explicit opt-in sound toggle.
