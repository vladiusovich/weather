import { LocationCoords } from "../LocationCoords";
import { HourlyRangeRequest } from "./MeteoRequest";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const airQualityVariables = [
    "european_aqi",
    "european_aqi_pm2_5",
    "european_aqi_pm10",
    "european_aqi_nitrogen_dioxide",
    "european_aqi_ozone",
    "european_aqi_sulphur_dioxide",
    "pm2_5",
    "pm10",
    "nitrogen_dioxide",
    "ozone",
    "sulphur_dioxide",
    "alder_pollen",
    "birch_pollen",
    "grass_pollen",
    "mugwort_pollen",
    "olive_pollen",
    "ragweed_pollen",
] as const;

/** Hourly variables of the Open-Meteo Air Quality API that the app uses */
export type AirQualityVariable = (typeof airQualityVariables)[number];

export type AirQualityRequest = {
    hourly: AirQualityVariable[];
    timezone?: string;
} & HourlyRangeRequest &
    LocationCoords;
