import dayjs from "dayjs";
import { getDayBounds } from "@domain/time/localDay";
import { HourlyPoint, RangeSummary, summarizeRange } from "./hourlySeries";
import { FactorLevel, getValueLevel, LevelThresholds } from "./level";

export type HumidityThresholds = {
    /** Dew point, °C: the day is rated by its most humid hour, the current hour by itself */
    dewPoint: LevelThresholds;
};

/**
 * Starting point, not a medical norm. Mugginess is rated by the dew point, not by relative humidity:
 * people used to a temperate climate start to notice humid air from a dew point of about 15–16 °C
 * (~60 °F, "muggy" in US forecasts), and from about 21 °C (70 °F) most find it oppressive.
 * Kept as a parameter of the helpers, so personal thresholds can replace it later.
 */
export const DEFAULT_HUMIDITY_THRESHOLDS: HumidityThresholds = {
    dewPoint: { moderate: 16, strong: 21 },
};

export type DayDewPoint = {
    /** Dew point over the day's hours, °C */
    summary: RangeSummary | null;
    /** Level of the day's highest dew point; null without dew point data */
    level: FactorLevel | null;
};

/** Mugginess of one local day (`day` is any moment of it) by its hourly dew point */
export const calcDayDewPoint = (
    dewPoint: HourlyPoint[],
    day: dayjs.ConfigType,
    thresholds: HumidityThresholds = DEFAULT_HUMIDITY_THRESHOLDS,
): DayDewPoint => {
    const { start, end } = getDayBounds(day);
    const summary = summarizeRange(dewPoint, start, end);

    return { summary, level: summary ? getValueLevel(summary.max, thresholds.dewPoint) : null };
};
