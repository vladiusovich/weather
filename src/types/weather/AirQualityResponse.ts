import { AirQualityVariable } from "./AirQualityRequest";

/** Open-Meteo Air Quality API answer; a variable without data for the place (pollen outside Europe) is all nulls */
export type AirQualityResponse = {
    latitude: number;
    longitude: number;
    timezone?: string;
    hourly?: Partial<Record<AirQualityVariable, (number | null)[]>> & { time: string[] };
    hourly_units?: Partial<Record<AirQualityVariable | "time", string>>;
};
