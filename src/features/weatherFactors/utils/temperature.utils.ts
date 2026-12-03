import { Dayjs } from "dayjs";
import { HourlyPoint } from "./hourly.utils";
import { FactorLevel, getFactorLevel, LevelThresholds } from "./levels.utils";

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

/**
 * A day counts only with most of its hours: a mean of a few night hours would look like a cold snap.
 * 18 of 24 also accepts days of 23 and 25 hours when clocks change.
 */
export const MIN_HOURS_PER_DAY = 18;

export type DayTemperatureSummary = { mean: number; min: number; max: number };

export type DayTemperature = {
    /** Local day, YYYY-MM-DD */
    day: string;
    summary: DayTemperatureSummary | null;
    previous: DayTemperatureSummary | null;
    /** Mean of the day minus mean of the previous day; null when either is missing */
    delta: number | null;
    level: FactorLevel | null;
};

/** Mean, min and max over the points in [start, end); null with fewer than `MIN_HOURS_PER_DAY` points */
export const summarizeRange = (points: HourlyPoint[], start: number, end: number): DayTemperatureSummary | null => {
    const values = points.filter(p => p.time >= start && p.time < end).map(p => p.value);
    if (values.length < MIN_HOURS_PER_DAY) return null;

    return {
        mean: values.reduce((sum, v) => sum + v, 0) / values.length,
        min: Math.min(...values),
        max: Math.max(...values),
    };
};

/** Temperature of one local day (`day` is any moment of it) compared with the previous day */
export const calcDayTemperature = (
    points: HourlyPoint[],
    day: Dayjs,
    thresholds: TemperatureThresholds = DEFAULT_TEMPERATURE_THRESHOLDS,
): DayTemperature => {
    const start = day.startOf("day");
    const summary = summarizeRange(points, start.valueOf(), start.add(1, "day").valueOf());
    const previous = summarizeRange(points, start.subtract(1, "day").valueOf(), start.valueOf());
    const delta = summary && previous ? summary.mean - previous.mean : null;

    return {
        day: start.format("YYYY-MM-DD"),
        summary,
        previous,
        delta,
        level: delta === null ? null : getFactorLevel(delta, thresholds.dayMeanChange),
    };
};

/** Today and tomorrow, by the local calendar of `now` */
export const calcTemperatureOutlook = (
    points: HourlyPoint[],
    now: Dayjs,
    thresholds: TemperatureThresholds = DEFAULT_TEMPERATURE_THRESHOLDS,
): { today: DayTemperature; tomorrow: DayTemperature } => ({
    today: calcDayTemperature(points, now, thresholds),
    tomorrow: calcDayTemperature(points, now.add(1, "day"), thresholds),
});

/** Whole degrees: 2.4 -> "2°", -0.4 -> "0°", -3.6 -> "−4°" */
export const formatTemperature = (value: number): string => {
    const rounded = Math.round(value);
    return `${rounded < 0 ? "−" : ""}${Math.abs(rounded)}°`;
};

/** A change with its sign, one decimal: −6.2°, +3.0°; zero has no sign */
export const formatTemperatureDelta = (delta: number): string => {
    const value = Math.round(delta * 10) / 10;
    if (value === 0) return "0°";
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}°`;
};

/** "warming" / "cooling" for the wording of a level; null for no change */
export const getTemperatureDirection = (delta: number): "warming" | "cooling" | null => {
    if (delta > 0) return "warming";
    if (delta < 0) return "cooling";
    return null;
};
