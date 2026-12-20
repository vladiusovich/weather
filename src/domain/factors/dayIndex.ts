import { FactorLevel, worseLevel } from "./level";

/** Weather factors that have a calm / moderate / strong level. Wind has none on purpose */
export type RatedFactor = "pressure" | "temperature" | "humidity" | "geoMagnetic" | "airQuality" | "pollen";

/** Factors that take part in the index, in the order they are listed. Remove one here to leave it out */
export const INDEX_FACTORS: readonly RatedFactor[] = [
    "pressure", "temperature", "humidity", "geoMagnetic", "airQuality", "pollen",
];

/** Levels of one day. Null: no data. A missing key: the factor doesn't apply here (no pollen forecast outside Europe) */
export type DayFactorLevels = Partial<Record<RatedFactor, FactorLevel | null>>;

export type DayIndex = {
    /** The worst factor's level; null when no factor has data */
    level: FactorLevel | null;
    /** Factors that gave this level; empty on a calm day */
    reasons: RatedFactor[];
    /** Factors without data: they may be worse than the level says */
    missing: RatedFactor[];
};

/** One level for a day: the worst factor wins. Levels aren't added up, so the result can always be explained */
export const calcDayIndex = (
    levels: DayFactorLevels,
    factors: readonly RatedFactor[] = INDEX_FACTORS,
): DayIndex => {
    const level = factors.reduce<FactorLevel | null>((worst, f) => worseLevel(worst, levels[f] ?? null), null);

    return {
        level,
        reasons: level === null || level === "calm" ? [] : factors.filter(f => levels[f] === level),
        missing: factors.filter(f => levels[f] === null),
    };
};
