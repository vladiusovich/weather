import dayjs from "dayjs";
import { calcDayAqi, DayAqi } from "@domain/factors/airQuality";
import { calcDayIndex, DayFactorLevels, DayIndex, INDEX_FACTORS, RatedFactor } from "@domain/factors/dayIndex";
import { calcDayStorm, DayStorm } from "@domain/factors/geoMagnetic";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { calcDayDewPoint, DayDewPoint } from "@domain/factors/humidity";
import { KpForecastPoint } from "@domain/factors/kpForecast";
import { FACTOR_LEVELS, FactorLevel } from "@domain/factors/level";
import { calcDayPollen, DayPollen, hasPollenData, PollenSeries } from "@domain/factors/pollen";
import { calcDayPressure, DayPressure } from "@domain/factors/pressure";
import { calcDayTemperature, DayTemperature } from "@domain/factors/temperature";
import { toDayKey } from "@domain/time/localDay";

export type WeatherLoadSources = {
    /** Sea-level pressure, hPa */
    pressure: HourlyPoint[];
    /** °C */
    temperature: HourlyPoint[];
    /** °C */
    dewPoint: HourlyPoint[];
    kp: KpForecastPoint[];
    /** Null when the air quality API gave nothing: air quality and pollen come from one request */
    air: { aqi: HourlyPoint[]; pollen: PollenSeries } | null;
};

/** What each factor does on one day: the figures behind its level */
export type DayFactors = {
    pressure: DayPressure;
    temperature: DayTemperature;
    humidity: DayDewPoint;
    geoMagnetic: DayStorm;
    airQuality: DayAqi | null;
    pollen: DayPollen | null;
};

export type DayLoad = {
    /** Local day, YYYY-MM-DD */
    day: string;
    factors: DayFactors;
    levels: DayFactorLevels;
    index: DayIndex;
};

/** Today and the two days after it: the hourly forecast (72 hours) and the Kp forecast cover no more whole days */
export const LOAD_DAYS = 3;

/** No pollen in the air is a calm day; it is unrated only when there is no forecast for the day */
const ratePollen = (pollen: DayPollen | null): FactorLevel | null => {
    if (!pollen?.hasData) return null;
    return pollen.level ?? "calm";
};

/** Every factor of one local day (`day` is any moment of it) and the index they give together */
export const calcDayLoad = (sources: WeatherLoadSources, day: dayjs.ConfigType): DayLoad => {
    const { air } = sources;
    const factors: DayFactors = {
        pressure: calcDayPressure(sources.pressure, day),
        temperature: calcDayTemperature(sources.temperature, day),
        humidity: calcDayDewPoint(sources.dewPoint, day),
        geoMagnetic: calcDayStorm(sources.kp, day),
        airQuality: air && calcDayAqi(air.aqi, day),
        pollen: air && calcDayPollen(air.pollen, day),
    };

    const levels: DayFactorLevels = {
        pressure: factors.pressure.level,
        temperature: factors.temperature.level,
        humidity: factors.humidity.level,
        geoMagnetic: factors.geoMagnetic.level,
        airQuality: factors.airQuality?.level ?? null,
    };
    // outside Europe there is no pollen forecast at all: the factor doesn't apply there
    if (air === null || hasPollenData(air.pollen)) {
        levels.pollen = ratePollen(factors.pollen);
    }

    return { day: toDayKey(day), factors, levels, index: calcDayIndex(levels) };
};

/** `LOAD_DAYS` days from today, by the local calendar of `now` */
export const calcWeatherLoad = (sources: WeatherLoadSources, now: dayjs.Dayjs): DayLoad[] =>
    Array.from({ length: LOAD_DAYS }, (_, i) => calcDayLoad(sources, now.add(i, "day")));

/** Factors of a day, the worst first, those without data last; the ones that don't apply are left out */
export const orderFactors = (levels: DayFactorLevels): RatedFactor[] => {
    const rank = (f: RatedFactor) => {
        const level = levels[f];
        return level ? FACTOR_LEVELS.indexOf(level) : -1;
    };
    return INDEX_FACTORS
        .filter(f => levels[f] !== undefined)
        .sort((a, b) => rank(b) - rank(a));
};

export const capitalizeFirst = (text: string): string => text.charAt(0).toLocaleUpperCase() + text.slice(1);
