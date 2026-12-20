import { AirPollutant } from "@domain/factors/airPollutant";
import { PollenType } from "@domain/factors/pollenType";

type HourlyValues = (number | null)[];

/**
 * Hourly air quality of a location; `time` comes from a request with timezone=GMT
 * ("2026-12-02T20:00", UTC without a suffix). Every array is as long as `time`; a missing hour is null.
 */
export type AirQualityHourly = {
    time: string[];
    /** European AQI, the worst of the pollutants' sub-indices */
    europeanAqi: HourlyValues;
    /** EAQI sub-index of each pollutant */
    pollutantAqi: Record<AirPollutant, HourlyValues>;
    /** Concentration of each pollutant, µg/m³ */
    concentration: Record<AirPollutant, HourlyValues>;
    /** Pollen, grains/m³; all null outside the European domain */
    pollen: Record<PollenType, HourlyValues>;
};

export type AirQualityData = {
    latitude: number;
    longitude: number;
    hourly: AirQualityHourly;
};
