import { Dayjs } from "dayjs";
import { HourlyPoint, RangeSummary, summarizeRange } from "@utils/hourlySeries.helper";
import { FactorLevel, getFactorLevel, LevelThresholds } from "@utils/factorLevel.helper";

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

/** "warming" / "cooling" for the wording of a level; null for no change */
export const getTemperatureDirection = (delta: number): "warming" | "cooling" | null => {
    if (delta > 0) return "warming";
    if (delta < 0) return "cooling";
    return null;
};
