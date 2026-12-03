/** Kp activity level: below 5 by NOAA wording, from 5 the G1..G5 storm scale */
export type KpLevel = "quiet" | "unsettled" | "active" | "g1" | "g2" | "g3" | "g4" | "g5";

export const KP_LEVELS: readonly KpLevel[] = ["quiet", "unsettled", "active", "g1", "g2", "g3", "g4", "g5"];

/** Theme tokens (see themes.ts): separate shades for light and dark mode */
export const KP_LEVEL_COLORS = {
    quiet: "$kpQuiet",
    unsettled: "$kpUnsettled",
    active: "$kpActive",
    g1: "$kpG1",
    g2: "$kpG2",
    g3: "$kpG3",
    g4: "$kpG4",
    g5: "$kpG5",
} as const satisfies Record<KpLevel, `$kp${string}`>;

/** Kp range for each level, as shown in the legend */
export const KP_LEVEL_RANGES: Record<KpLevel, string> = {
    quiet: "0–2",
    unsettled: "3",
    active: "4",
    g1: "5",
    g2: "6",
    g3: "7",
    g4: "8",
    g5: "9",
};

/** Kp comes in thirds (2.33, 2.67), so 2.67 already counts as "3-" */
const toThirds = (kp: number) => Math.round(kp * 3);

export const getKpLevel = (kp: number): KpLevel => {
    const whole = Math.round(toThirds(Math.max(0, Math.min(9, kp))) / 3);
    if (whole <= 2) return "quiet";
    if (whole === 3) return "unsettled";
    if (whole === 4) return "active";
    return `g${whole - 4}` as KpLevel;
};

/**
 * Standard Kp notation in thirds: 2.33 -> "2+", 2.67 -> "3−", 3 -> "3".
 * Negative and NaN values come back as an empty string.
 */
export const formatKp = (kp: number): string => {
    if (!Number.isFinite(kp) || kp < 0) return "";

    const thirds = toThirds(Math.min(9, kp));
    const whole = Math.round(thirds / 3);
    const rest = thirds - whole * 3;

    if (rest > 0) return `${whole}+`;
    if (rest < 0) return `${whole}−`;
    return String(whole);
};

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
    return KP_THIRDS_TO_AP[Math.min(KP_THIRDS_TO_AP.length - 1, toThirds(kp))];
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
