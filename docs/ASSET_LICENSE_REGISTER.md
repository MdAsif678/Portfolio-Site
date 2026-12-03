# Asset & License Register

All external textures, HDRIs, 3D models, and audio assets used in this portfolio **must** have verified permissive licenses (`Public Domain`, `CC0`, or `CC BY 4.0`) and documented attribution. Do not bundle unverified or copyrighted assets.

## Assets in the running site

The Saturn, Saturn Ring, Earth Day and Stars + Milky Way 2K maps come from [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Local WebP conversions are in `public/textures`. The ring profile was resized to four identical radial sampling rows. The fallback stills and project screenshot are renders of these adapted assets. The footer includes attribution.

Geist Latin is self-hosted from the Fontsource distribution under the SIL Open Font License. Its notice is in `public/fonts/OFL.txt`. The ambient audio is synthesized on user input.

Lighting and framing reference: [Cassini’s natural-colour Saturn mosaic](https://science.nasa.gov/resource/saturn-on-the-final-frontier/).

> Historical foundation note: Phase 1 does **not** download large binary textures/audio into git prematurely. Fetch and compress only the specific assets needed during Phase 2+ implementation according to the resolution caps below.

---

## 1. Registered Asset Sources

| ID | Category | Title & Author | Source URL | License | Attribution Required? | Format & Resolution Cap |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `nasa-blue-marble-ng` | Planet Texture | NASA Visible Earth — Blue Marble Next Generation | https://visibleearth.nasa.gov/ | Public Domain (U.S. Gov / NASA) | No (courtesy credit recommended; avoid NASA logo/insignia) | Equirectangular WebP or KTX2 (`2048x1024` desktop, `1024x512` mobile) |
| `sss-earth-maps-2k` | Planet Texture | 2K Earth Day, Normal & Cloud Maps — Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 | **Yes** | `2048x1024` WebP/KTX2 |
| `polyhaven-rogland-clear-night` | HDRI Lighting | `rogland_clear_night` — Poly Haven | https://polyhaven.com/a/rogland_clear_night | CC0 (Public Domain) | No | `1K` `.hdr` or prefiltered PMREM |
| `polyhaven-kloppenheim-02-puresky` | HDRI Lighting | `kloppenheim_02_puresky` — Poly Haven | https://polyhaven.com/a/kloppenheim_02_puresky | CC0 (Public Domain) | No | `1K` `.hdr` |
| `sketchfab-asteroid-rykerwatts` | 3D Model | `19663 Rykerwatts` — everett ferrera (`@kate.nelots`) | https://sketchfab.com/3d-models/19663-rykerwatts-4f91358ab9f54426b66d7aad38e03c70 | CC BY 4.0 | **Yes** | `.glb` optimized with `gltf-transform` (Draco/Meshopt, `< 150 KB`) |
| `freesound-interstellar-drone-04` | Ambient Audio | `Interstellar_Ambient_Drone_04` — SignatureSoundsOrg | https://freesound.org/people/SignatureSoundsOrg/sounds/764920/ | CC0 | No | `.mp3` / `.ogg` loop (`< 1.5 MB`, lazy-loaded only on user click) |

---

## 2. Required Attribution Strings (Include in Site Credits / README if Used)

- **Solar System Scope (CC BY 4.0):**
  > Earth texture maps by Solar System Scope (https://www.solarsystemscope.com/textures/), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
- **Sketchfab Asteroid (CC BY 4.0):**
  > "19663 Rykerwatts" (https://sketchfab.com/3d-models/19663-rykerwatts-4f91358ab9f54426b66d7aad38e03c70) by everett ferrera (`@kate.nelots`), licensed under Creative Commons Attribution (CC BY 4.0).
- **NASA Visible Earth (Public Domain courtesy credit):**
  > Earth imagery courtesy of NASA Visible Earth / Blue Marble Next Generation.

---

## 3. Asset Pipeline Rules for Astra

1. **Never commit raw 8K/16K/24K source files** into `public/` or `src/assets/`. Downsample equirectangular maps to `2048x1024` (and `1024x512` mobile fallback if needed) and convert to WebP or KTX2/Basis Universal.
2. **Compress GLB models** via `@gltf-transform/cli` (`optimize --compress draco --texture-compress webp`).
3. **Zero autoplay audio:** Fetch the ambient audio track **only** when the user clicks `AudioToggle` for the first time (`fetch` / `<audio>` lazy initialization).
4. **Update `src/data/assets.manifest.ts`** whenever adding a new external texture, HDRI, model, or sound effect.

## Descent sequence

The rock uses a resized Solar System Scope Moon map. The upper clouds and deeper materials sample a resized Jupiter map from the same CC BY 4.0 collection. The shader transforms those maps for the imagined interior.

The finale uses the stationary WebM and a still from [NASA SVS visualization 13326](https://svs.gsfc.nasa.gov/13326/), credited to NASA’s Goddard Space Flight Center / Jeremy Schnittman. The browser draws the foreground infall separately.

The TrustLens project view includes Team Breaking Bugs’ own [report overview screenshot](https://github.com/MdAsif678/Hackmatrix_Breaking_Bugs/blob/main/docs/screenshots/report-overview.jpg), resized to WebP for this portfolio. Its authors retain the original rights.
