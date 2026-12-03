/** How strong a weather change is for a weather-sensitive person; shared by all weather factors */
export type FactorLevel = "calm" | "moderate" | "strong";

export const FACTOR_LEVELS: readonly FactorLevel[] = ["calm", "moderate", "strong"];

/** Change (either sign) from which a level starts, in the factor's own unit */
export type LevelThresholds = { moderate: number; strong: number };

export const getFactorLevel = (delta: number, thresholds: LevelThresholds): FactorLevel => {
    const abs = Math.abs(delta);
    if (abs >= thresholds.strong) return "strong";
    if (abs >= thresholds.moderate) return "moderate";
    return "calm";
};

export const compareLevels = (a: FactorLevel, b: FactorLevel): number =>
    FACTOR_LEVELS.indexOf(a) - FACTOR_LEVELS.indexOf(b);

/** The worse of two levels; null means "no data" and loses to any level */
export const worseLevel = (a: FactorLevel | null, b: FactorLevel | null): FactorLevel | null => {
    if (a === null) return b;
    if (b === null) return a;
    return compareLevels(a, b) >= 0 ? a : b;
};
