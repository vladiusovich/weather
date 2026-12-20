import { KpLevel, kpToThirds } from "@domain/factors/kpLevel";

/**
 * Standard Kp -> ap conversion (nT), indexed by Kp in thirds: 0, 0+, 1−, 1, 1+ ... 9−, 9.
 * Daily Ap is the mean of the eight 3-hour ap values.
 */
const KP_THIRDS_TO_AP = [
    0, 2, 3, 4, 5, 6, 7, 9, 12, 15, 18, 22, 27, 32,
    39, 48, 56, 67, 80, 94, 111, 132, 154, 179, 207, 236, 300, 400,
] as const;

export const kpToAp = (kp: number): number => {
    if (!Number.isFinite(kp) || kp < 0) return 0;
    return KP_THIRDS_TO_AP[Math.min(KP_THIRDS_TO_AP.length - 1, kpToThirds(kp))];
};

/** NOAA daily Ap classes: quiet < 8, unsettled < 16, active < 30, minor storm < 50, major < 100, severe */
export const getApLevel = (ap: number): KpLevel => {
    if (ap < 8) return "quiet";
    if (ap < 16) return "unsettled";
    if (ap < 30) return "active";
    if (ap < 50) return "g1";
    if (ap < 100) return "g2";
    return "g3";
};
