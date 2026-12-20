/** Kp activity level: below 5 by NOAA wording, from 5 the G1..G5 storm scale */
export type KpLevel = "quiet" | "unsettled" | "active" | "g1" | "g2" | "g3" | "g4" | "g5";

export const KP_LEVELS: readonly KpLevel[] = ["quiet", "unsettled", "active", "g1", "g2", "g3", "g4", "g5"];

/** Kp comes in thirds (2.33, 2.67), so 2.67 already counts as "3-" */
export const kpToThirds = (kp: number) => Math.round(kp * 3);

export const getKpLevel = (kp: number): KpLevel => {
    const whole = Math.round(kpToThirds(Math.max(0, Math.min(9, kp))) / 3);
    if (whole <= 2) return "quiet";
    if (whole === 3) return "unsettled";
    if (whole === 4) return "active";
    return `g${whole - 4}` as KpLevel;
};
