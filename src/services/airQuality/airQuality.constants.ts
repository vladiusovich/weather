import { AirQualityVariable } from "@appTypes/weather/AirQualityRequest";
import { AirPollutant } from "@domain/factors/airPollutant";
import { PollenType } from "@domain/factors/pollenType";

/** API variable of each pollutant's concentration and EAQI sub-index */
export const POLLUTANT_VARIABLES: Record<AirPollutant, { concentration: AirQualityVariable; aqi: AirQualityVariable }> = {
    pm25: { concentration: "pm2_5", aqi: "european_aqi_pm2_5" },
    pm10: { concentration: "pm10", aqi: "european_aqi_pm10" },
    nitrogenDioxide: { concentration: "nitrogen_dioxide", aqi: "european_aqi_nitrogen_dioxide" },
    ozone: { concentration: "ozone", aqi: "european_aqi_ozone" },
    sulphurDioxide: { concentration: "sulphur_dioxide", aqi: "european_aqi_sulphur_dioxide" },
};

export const POLLEN_VARIABLES: Record<PollenType, AirQualityVariable> = {
    alder: "alder_pollen",
    birch: "birch_pollen",
    grass: "grass_pollen",
    mugwort: "mugwort_pollen",
    olive: "olive_pollen",
    ragweed: "ragweed_pollen",
};

const hourly: AirQualityVariable[] = [
    "european_aqi",
    ...Object.values(POLLUTANT_VARIABLES).flatMap(v => [v.concentration, v.aqi]),
    ...Object.values(POLLEN_VARIABLES),
];

export const airQualityRequestConfiguration = {
    hourly,
    // same hourly range as the weather: all of yesterday (8-hour ozone means) and all of tomorrow
    // eslint-disable-next-line camelcase -- API parameter name
    past_hours: 48,
    // eslint-disable-next-line camelcase -- API parameter name
    forecast_hours: 72,
    timezone: "GMT",
};
