import { Dayjs } from "dayjs";
import { AIR_POLLUTANTS, AirPollutant } from "@services/airQuality/types/AirQualityData";
import { findCurrentPoint, HourlyPoint, MIN_HOURS_PER_DAY, RangeSummary, summarizeRange } from "@utils/hourlySeries.helper";
import { FactorLevel, getValueLevel, LevelThresholds } from "@utils/factorLevel.helper";

const HOUR = 3_600_000;

/** Bands of the European Air Quality Index as Open-Meteo computes it (0–20 good … above 100 extremely poor) */
export type EaqiCategory = "good" | "fair" | "moderate" | "poor" | "veryPoor" | "extremelyPoor";

export const EAQI_CATEGORIES: readonly { category: EaqiCategory; from: number }[] = [
    { category: "good", from: 0 },
    { category: "fair", from: 20 },
    { category: "moderate", from: 40 },
    { category: "poor", from: 60 },
    { category: "veryPoor", from: 80 },
    { category: "extremelyPoor", from: 100 },
];

export const getEaqiCategory = (aqi: number): EaqiCategory => {
    let category: EaqiCategory = "good";
    for (const band of EAQI_CATEGORIES) {
        if (aqi >= band.from) category = band.category;
    }
    return category;
};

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

export type GuidelineAveraging = "24h" | "8h";

/**
 * WHO global air quality guidelines (2021), short-term levels, µg/m³: a 24-hour mean, or for ozone the
 * day's highest 8-hour mean. The WHO recommends not exceeding them on more than 3–4 days a year.
 */
export const WHO_GUIDELINES: Record<AirPollutant, { value: number; averaging: GuidelineAveraging }> = {
    pm25: { value: 15, averaging: "24h" },
    pm10: { value: 45, averaging: "24h" },
    nitrogenDioxide: { value: 25, averaging: "24h" },
    ozone: { value: 100, averaging: "8h" },
    sulphurDioxide: { value: 40, averaging: "24h" },
};

/** The part of the day the "cleanest hours" are looked for in: local hours [from, to) */
export const DAYTIME_HOURS = { from: 7, to: 22 };

/** Length of the "cleanest hours" window, hours */
export const CLEAN_WINDOW_HOURS = 3;

export type AirQualitySeries = {
    /** European AQI */
    aqi: HourlyPoint[];
    /** EAQI sub-index of each pollutant */
    pollutantAqi: Record<AirPollutant, HourlyPoint[]>;
    /** µg/m³ */
    concentration: Record<AirPollutant, HourlyPoint[]>;
};

export type PollutantDay = {
    pollutant: AirPollutant;
    /** 24-hour mean, or for ozone the day's highest 8-hour mean, µg/m³ */
    value: number;
    guideline: number;
    averaging: GuidelineAveraging;
    exceeds: boolean;
};

export type CleanAirWindow = {
    /** Epoch ms of the first hour */
    start: number;
    /** Epoch ms right after the last hour */
    end: number;
    /** The window's highest European AQI */
    aqi: number;
};

export type DayAirQuality = {
    /** Local day, YYYY-MM-DD */
    day: string;
    /** European AQI over the day's hours */
    aqi: RangeSummary | null;
    /** Band of the day's worst hour */
    category: EaqiCategory | null;
    /** Level of the day's worst hour for sensitive people */
    level: FactorLevel | null;
    /** Epoch ms of the day's worst hour (the first one on a tie) */
    worstHour: number | null;
    /** The pollutant with the highest sub-index in the worst hour */
    dominant: AirPollutant | null;
    /** Hours with the index at or above the moderate threshold */
    elevatedHours: number | null;
    /** Pollutants with enough data for the day, in `AIR_POLLUTANTS` order */
    pollutants: PollutantDay[];
    /** Daytime hours with the cleanest air; for today only the hours from now on */
    cleanest: CleanAirWindow | null;
};

export type CurrentAirQuality = {
    /** Start of the current hour, epoch ms */
    time: number;
    aqi: number;
    category: EaqiCategory;
    level: FactorLevel;
    dominant: AirPollutant | null;
    /** µg/m³ in the current hour */
    concentration: Record<AirPollutant, number | null>;
};

const valueAt = (points: HourlyPoint[], time: number): number | null =>
    points.find(p => p.time === time)?.value ?? null;

/** The pollutant with the highest sub-index in this hour; null without sub-indices */
export const dominantPollutant = (
    pollutantAqi: Record<AirPollutant, HourlyPoint[]>,
    time: number,
): AirPollutant | null => {
    let dominant: AirPollutant | null = null;
    let highest = -Infinity;
    for (const pollutant of AIR_POLLUTANTS) {
        const value = valueAt(pollutantAqi[pollutant], time);
        if (value !== null && value > highest) {
            highest = value;
            dominant = pollutant;
        }
    }
    return dominant;
};

/**
 * Highest 8-hour mean over the windows that end in [start, end), as the WHO and the EU rate ozone
 * (the first window of a day starts at 17:00 the day before). A window needs all 8 hours;
 * null with fewer than `MIN_HOURS_PER_DAY` complete windows.
 */
export const maxEightHourMean = (points: HourlyPoint[], start: number, end: number): number | null => {
    const byTime = new Map(points.map(p => [p.time, p.value]));
    const means: number[] = [];

    for (const p of points) {
        if (p.time < start || p.time >= end) continue;

        let sum = 0;
        let complete = true;
        for (let i = 0; i < 8; i++) {
            const value = byTime.get(p.time - i * HOUR);
            if (value === undefined) {
                complete = false;
                break;
            }
            sum += value;
        }
        if (complete) means.push(sum / 8);
    }

    return means.length >= MIN_HOURS_PER_DAY ? Math.max(...means) : null;
};

/**
 * The `CLEAN_WINDOW_HOURS` consecutive hours with the lowest highest index, within `DAYTIME_HOURS`
 * of the day and not before `notBefore`; the earliest one on a tie. Null when no window has data for every hour.
 */
export const findCleanestWindow = (aqi: HourlyPoint[], day: Dayjs, notBefore: number = -Infinity): CleanAirWindow | null => {
    const from = Math.max(day.startOf("day").hour(DAYTIME_HOURS.from).valueOf(), notBefore);
    const to = day.startOf("day").hour(DAYTIME_HOURS.to).valueOf();
    const byTime = new Map(aqi.map(p => [p.time, p.value]));
    let best: CleanAirWindow | null = null;

    for (const p of aqi) {
        const end = p.time + CLEAN_WINDOW_HOURS * HOUR;
        if (p.time < from || end > to) continue;

        const values = Array.from({ length: CLEAN_WINDOW_HOURS }, (_, i) => byTime.get(p.time + i * HOUR));
        if (values.some(v => v === undefined)) continue;

        const highest = Math.max(...(values as number[]));
        if (!best || highest < best.aqi) {
            best = { start: p.time, end, aqi: highest };
        }
    }
    return best;
};

/** Pollutants against the WHO short-term guidelines for one local day [start, end) */
const calcPollutantDays = (concentration: Record<AirPollutant, HourlyPoint[]>, start: number, end: number): PollutantDay[] =>
    AIR_POLLUTANTS.flatMap((pollutant) => {
        const guideline = WHO_GUIDELINES[pollutant];
        const value = guideline.averaging === "8h"
            ? maxEightHourMean(concentration[pollutant], start, end)
            : summarizeRange(concentration[pollutant], start, end)?.mean ?? null;

        return value === null ? [] : [{
            pollutant,
            value,
            guideline: guideline.value,
            averaging: guideline.averaging,
            exceeds: value > guideline.value,
        }];
    });

/** Air quality of one local day (`day` is any moment of it) */
export const calcDayAirQuality = (
    series: AirQualitySeries,
    day: Dayjs,
    notBefore?: number,
    thresholds: AirQualityThresholds = DEFAULT_AIR_QUALITY_THRESHOLDS,
): DayAirQuality => {
    const start = day.startOf("day").valueOf();
    const end = day.startOf("day").add(1, "day").valueOf();
    const aqi = summarizeRange(series.aqi, start, end);
    const dayPoints = series.aqi.filter(p => p.time >= start && p.time < end);
    const worst = aqi ? dayPoints.find(p => p.value === aqi.max) ?? null : null;

    return {
        day: day.startOf("day").format("YYYY-MM-DD"),
        aqi,
        category: aqi ? getEaqiCategory(aqi.max) : null,
        level: aqi ? getValueLevel(aqi.max, thresholds.aqi) : null,
        worstHour: worst?.time ?? null,
        dominant: worst ? dominantPollutant(series.pollutantAqi, worst.time) : null,
        elevatedHours: aqi ? dayPoints.filter(p => p.value >= thresholds.aqi.moderate).length : null,
        pollutants: calcPollutantDays(series.concentration, start, end),
        cleanest: aqi ? findCleanestWindow(series.aqi, day, notBefore) : null,
    };
};

/** Today (its cleanest hours from the current hour on) and tomorrow, by the local calendar of `now` */
export const calcAirQualityOutlook = (
    series: AirQualitySeries,
    now: Dayjs,
    thresholds: AirQualityThresholds = DEFAULT_AIR_QUALITY_THRESHOLDS,
): { today: DayAirQuality; tomorrow: DayAirQuality } => ({
    today: calcDayAirQuality(series, now, now.startOf("hour").valueOf(), thresholds),
    tomorrow: calcDayAirQuality(series, now.add(1, "day"), undefined, thresholds),
});

/** The current hour (the last one not later than `now`); undefined without an index for it */
export const calcCurrentAirQuality = (
    series: AirQualitySeries,
    now: number,
    thresholds: AirQualityThresholds = DEFAULT_AIR_QUALITY_THRESHOLDS,
): CurrentAirQuality | undefined => {
    const aqi = findCurrentPoint(series.aqi, now);
    if (!aqi) return undefined;

    return {
        time: aqi.time,
        aqi: aqi.value,
        category: getEaqiCategory(aqi.value),
        level: getValueLevel(aqi.value, thresholds.aqi),
        dominant: dominantPollutant(series.pollutantAqi, aqi.time),
        concentration: Object.fromEntries(
            AIR_POLLUTANTS.map(p => [p, valueAt(series.concentration[p], aqi.time)]),
        ) as Record<AirPollutant, number | null>,
    };
};

/** Whole index: 37.6 -> "38" */
export const formatAqi = (value: number): string => `${Math.round(value)}`;

/** Whole µg/m³, but one decimal below 10 so low values don't all read "0" or "1": 4.26 -> "4.3", 37.6 -> "38" */
export const formatConcentration = (value: number): string =>
    (value < 10 ? `${Math.round(value * 10) / 10}` : `${Math.round(value)}`);
