import dayjs from "dayjs";
import { getDayBounds } from "@domain/time/localDay";
import { GeoStormLevel, KpForecastPoint } from "./kpForecast";
import { FactorLevel, getValueLevel, LevelThresholds } from "./level";

export type GeoMagneticThresholds = {
    /** NOAA storm level (G1–G5) of the day's strongest slot */
    storm: LevelThresholds;
};

/**
 * Starting point, not a medical norm: research on geomagnetic storms and wellbeing is weak and mixed.
 * Kept as a parameter of the helpers, so personal thresholds can replace it later.
 */
export const DEFAULT_GEOMAGNETIC_THRESHOLDS: GeoMagneticThresholds = {
    storm: { moderate: 1, strong: 2 },
};

/** A day has 8 three-hour slots; like hourly factors, it counts only with most of them */
export const MIN_SLOTS_PER_DAY = 6;

export type DayStorm = {
    /** The day's highest Kp; null without data for most of the day */
    maxKp: number | null;
    /** The day's highest storm level, 0 = no storm; null without data */
    stormLevel: GeoStormLevel | null;
    level: FactorLevel | null;
};

/** Geomagnetic level of one local day (`day` is any moment of it) by its strongest 3-hour slot */
export const calcDayStorm = (
    points: KpForecastPoint[],
    day: dayjs.ConfigType,
    thresholds: GeoMagneticThresholds = DEFAULT_GEOMAGNETIC_THRESHOLDS,
): DayStorm => {
    const { start, end } = getDayBounds(day);
    const slots = points.filter((p) => {
        const time = Date.parse(p.time);
        return time >= start && time < end;
    });
    if (slots.length < MIN_SLOTS_PER_DAY) return { maxKp: null, stormLevel: null, level: null };

    const stormLevel = Math.max(...slots.map(p => p.stormLevel)) as GeoStormLevel;
    return { maxKp: Math.max(...slots.map(p => p.kp)), stormLevel, level: getValueLevel(stormLevel, thresholds.storm) };
};
