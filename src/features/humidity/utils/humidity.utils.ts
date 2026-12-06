import { Dayjs } from "dayjs";
import { findCurrentPoint, HourlyPoint, RangeSummary, summarizeRange } from "@utils/hourlySeries.helper";
import { FactorLevel, getValueLevel, LevelThresholds } from "@utils/factorLevel.helper";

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

/** Room temperature for the "outdoor air heated indoors" estimate, °C */
export const INDOOR_TEMPERATURE = 22;

export type DayHumidity = {
    /** Local day, YYYY-MM-DD */
    day: string;
    /** Relative humidity, % */
    humidity: RangeSummary | null;
    /** Dew point, °C */
    dewPoint: RangeSummary | null;
    /** Hours of the day with the dew point at or above the moderate threshold; null without dew point data */
    humidHours: number | null;
    /** Level of the day's highest dew point; null without dew point data */
    level: FactorLevel | null;
};

export type CurrentHumidity = {
    /** Start of the current hour, epoch ms */
    time: number;
    /** Relative humidity, % */
    humidity: number;
    /** Dew point, °C */
    dewPoint: number | null;
    level: FactorLevel | null;
    /**
     * Relative humidity this air would have heated to `INDOOR_TEMPERATURE`, %;
     * null when it is not colder outside or there is no dew point
     */
    indoorHumidity: number | null;
};

/**
 * Saturation vapour pressure over water, hPa: the Magnus formula with the coefficients
 * recommended by the WMO (6.112, 17.62, 243.12). Also used below 0 °C, like Open-Meteo's dew point.
 */
export const saturationVapourPressure = (temperature: number): number =>
    6.112 * Math.exp((17.62 * temperature) / (243.12 + temperature));

/**
 * Relative humidity, %, of air with this dew point at another temperature: the amount of water
 * stays the same, only the temperature changes. Capped at 100 (it would be fog/condensation).
 */
export const relativeHumidityAt = (dewPoint: number, temperature: number): number =>
    Math.min(100, (100 * saturationVapourPressure(dewPoint)) / saturationVapourPressure(temperature));

/** Humidity of one local day (`day` is any moment of it); humidity and dew point are hourly series */
export const calcDayHumidity = (
    humidity: HourlyPoint[],
    dewPoint: HourlyPoint[],
    day: Dayjs,
    thresholds: HumidityThresholds = DEFAULT_HUMIDITY_THRESHOLDS,
): DayHumidity => {
    const start = day.startOf("day").valueOf();
    const end = day.startOf("day").add(1, "day").valueOf();
    const dewPointSummary = summarizeRange(dewPoint, start, end);

    return {
        day: day.startOf("day").format("YYYY-MM-DD"),
        humidity: summarizeRange(humidity, start, end),
        dewPoint: dewPointSummary,
        humidHours: dewPointSummary
            ? dewPoint.filter(p => p.time >= start && p.time < end && p.value >= thresholds.dewPoint.moderate).length
            : null,
        level: dewPointSummary ? getValueLevel(dewPointSummary.max, thresholds.dewPoint) : null,
    };
};

/** Today and tomorrow, by the local calendar of `now` */
export const calcHumidityOutlook = (
    humidity: HourlyPoint[],
    dewPoint: HourlyPoint[],
    now: Dayjs,
    thresholds: HumidityThresholds = DEFAULT_HUMIDITY_THRESHOLDS,
): { today: DayHumidity; tomorrow: DayHumidity } => ({
    today: calcDayHumidity(humidity, dewPoint, now, thresholds),
    tomorrow: calcDayHumidity(humidity, dewPoint, now.add(1, "day"), thresholds),
});

/** The current hour (the last one not later than `now`); undefined without relative humidity for it */
export const calcCurrentHumidity = (
    series: { humidity: HourlyPoint[]; dewPoint: HourlyPoint[]; temperature: HourlyPoint[] },
    now: number,
    thresholds: HumidityThresholds = DEFAULT_HUMIDITY_THRESHOLDS,
    indoorTemperature: number = INDOOR_TEMPERATURE,
): CurrentHumidity | undefined => {
    const humidity = findCurrentPoint(series.humidity, now);
    if (!humidity) return undefined;

    const sameHour = (points: HourlyPoint[]) => points.find(p => p.time === humidity.time)?.value ?? null;
    const dewPoint = sameHour(series.dewPoint);
    const temperature = sameHour(series.temperature);

    return {
        time: humidity.time,
        humidity: humidity.value,
        dewPoint,
        level: dewPoint === null ? null : getValueLevel(dewPoint, thresholds.dewPoint),
        indoorHumidity: dewPoint !== null && temperature !== null && temperature < indoorTemperature
            ? relativeHumidityAt(dewPoint, indoorTemperature)
            : null,
    };
};

/** Whole percent: 87.6 -> "88%" */
export const formatHumidity = (value: number): string => `${Math.round(value)}%`;
