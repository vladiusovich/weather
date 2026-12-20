import dayjs from "dayjs";
import { getDayBounds } from "@domain/time/localDay";
import { HourlyPoint, RangeSummary, summarizeRange } from "./hourlySeries";
import { FactorLevel, getValueLevel, LevelThresholds } from "./level";

export type AirQualityThresholds = {
    /** European AQI from which the air counts as moderate / strong for sensitive people */
    aqi: LevelThresholds;
};

/**
 * Levels for sensitive groups (asthma, COPD, heart disease, children, older people), after the EEA's advice
 * for each EAQI band: nothing to change up to "fair"; from "moderate" consider reducing intense outdoor
 * activity if symptoms appear; from "poor" reduce physical activity outdoors.
 * Kept as a parameter of the helpers, so personal thresholds can replace it later.
 */
export const DEFAULT_AIR_QUALITY_THRESHOLDS: AirQualityThresholds = {
    aqi: { moderate: 40, strong: 60 },
};

export type DayAqi = {
    /** European AQI over the day's hours */
    summary: RangeSummary | null;
    /** Level of the day's worst hour for sensitive people; null without data for most of the day */
    level: FactorLevel | null;
};

/** Air quality level of one local day (`day` is any moment of it) by its hourly European AQI */
export const calcDayAqi = (
    aqi: HourlyPoint[],
    day: dayjs.ConfigType,
    thresholds: AirQualityThresholds = DEFAULT_AIR_QUALITY_THRESHOLDS,
): DayAqi => {
    const { start, end } = getDayBounds(day);
    const summary = summarizeRange(aqi, start, end);

    return { summary, level: summary ? getValueLevel(summary.max, thresholds.aqi) : null };
};
