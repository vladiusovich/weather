/** Kp activity level: below 5 by NOAA wording, from 5 the G1..G5 storm scale */
export type KpLevel = "quiet" | "unsettled" | "active" | "g1" | "g2" | "g3" | "g4" | "g5";

export const KP_LEVELS: readonly KpLevel[] = ["quiet", "unsettled", "active", "g1", "g2", "g3", "g4", "g5"];

export const KP_LEVEL_COLORS: Record<KpLevel, `#${string}`> = {
    quiet: "#4CAF50",
    unsettled: "#C0CA33",
    active: "#FFB300",
    g1: "#FB8C00",
    g2: "#F4511E",
    g3: "#E53935",
    g4: "#B71C1C",
    g5: "#8E24AA",
};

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
