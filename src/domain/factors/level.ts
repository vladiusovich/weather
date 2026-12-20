/** How strong a weather change is for a weather-sensitive person; shared by all weather factors */
export type FactorLevel = "calm" | "moderate" | "strong";

export const FACTOR_LEVELS: readonly FactorLevel[] = ["calm", "moderate", "strong"];

/** Value from which a level starts, in the factor's own unit: a change of either sign or a plain value */
export type LevelThresholds = { moderate: number; strong: number };

/** Level of a value that is worse the higher it is (dew point); a negative value is always calm */
export const getValueLevel = (value: number, thresholds: LevelThresholds): FactorLevel => {
    if (value >= thresholds.strong) return "strong";
    if (value >= thresholds.moderate) return "moderate";
    return "calm";
};

/** Level of a change: a drop and a rise count alike */
export const getFactorLevel = (delta: number, thresholds: LevelThresholds): FactorLevel =>
    getValueLevel(Math.abs(delta), thresholds);

export const compareLevels = (a: FactorLevel, b: FactorLevel): number =>
    FACTOR_LEVELS.indexOf(a) - FACTOR_LEVELS.indexOf(b);

/** The worse of two levels; null means "no data" and loses to any level */
export const worseLevel = (a: FactorLevel | null, b: FactorLevel | null): FactorLevel | null => {
    if (a === null) return b;
    if (b === null) return a;
    return compareLevels(a, b) >= 0 ? a : b;
};
