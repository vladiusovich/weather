import dayjs from "dayjs";
import { getDayBounds, toDayKey } from "@domain/time/localDay";
import { HourlyPoint, RangeSummary, summarizeRange } from "./hourlySeries";
import { FactorLevel, getFactorLevel, LevelThresholds } from "./level";

export type TemperatureThresholds = {
    /** Change of the day's mean temperature against the previous day, °C */
    dayMeanChange: LevelThresholds;
};

/**
 * Starting point, not a medical norm: biometeorology calls a day-to-day change of the mean temperature
 * of more than a few degrees noticeable and ~10 °C sharp. Kept as a parameter of the helpers,
 * so personal thresholds can replace it later.
 */
export const DEFAULT_TEMPERATURE_THRESHOLDS: TemperatureThresholds = {
    dayMeanChange: { moderate: 6, strong: 10 },
};

export type DayTemperature = {
    /** Local day, YYYY-MM-DD */
    day: string;
    summary: RangeSummary | null;
    previous: RangeSummary | null;
    /** Mean of the day minus mean of the previous day; null when either is missing */
    delta: number | null;
    level: FactorLevel | null;
};

/** Temperature of one local day (`day` is any moment of it) compared with the previous day */
export const calcDayTemperature = (
    points: HourlyPoint[],
    day: dayjs.ConfigType,
    thresholds: TemperatureThresholds = DEFAULT_TEMPERATURE_THRESHOLDS,
): DayTemperature => {
    const { start, end } = getDayBounds(day);
    const summary = summarizeRange(points, start, end);
    const previous = summarizeRange(points, getDayBounds(dayjs(day).subtract(1, "day")).start, start);
    const delta = summary && previous ? summary.mean - previous.mean : null;

    return {
        day: toDayKey(day),
        summary,
        previous,
        delta,
        level: delta === null ? null : getFactorLevel(delta, thresholds.dayMeanChange),
    };
};
