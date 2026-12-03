import { Euler, Vector3 } from 'three';

// A single orientation and distant sun keep cloud belts, ring shadows and dust aligned.
export const axialTilt = new Euler(0.235, 0, 0.37, 'ZXY');
export const ringNormal = new Vector3(0, 1, 0).applyEuler(axialTilt);
export const ringAxis = new Vector3(1, 0, 0).applyEuler(axialTilt);
export const sunlight = new Vector3(-0.75, 0.59, -0.24).normalize();
export const ringLimits = [1.12, 2.32] as const;
