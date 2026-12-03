import { Vector2, Vector3 } from 'three';

export const experienceRefs = {
  scrollProgress: 0,
  // Hero = 0, ring release = 1, project chapters start at 2.
  flight: 0,
  corePull: 0,
  heroEntranceProgress: 0,
  ringAssembly: 0,
  skipEntrance: false,
  isHeroPlanetHovered: false,
  isRingHovered: false,
  ringDispersion: 0,
  ringCursorLocal: new Vector2(99, 99),
  heroPosition: new Vector3(),
  heroRadius: 1,
};
