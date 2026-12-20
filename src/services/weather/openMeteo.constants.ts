import { Settings } from "../settings/settings";

const requestConfiguration: Settings = {
    current: [
        "temperature_2m",
        "apparent_temperature",
        "precipitation",
        "weather_code",
        "pressure_msl",
        "surface_pressure",
        "wind_speed_10m",
        "wind_direction_10m",
    ],
    daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_probability_mean",
        "apparent_temperature_max",
        "apparent_temperature_min",
        "sunrise",
        "sunset",
        "daylight_duration",
    ],
    hourly: [
        "temperature_2m",
        "relative_humidity_2m",
        "dew_point_2m",
        "apparent_temperature",
        "precipitation_probability",
        "weather_code",
        "pressure_msl",
        "surface_pressure",
        "wind_speed_10m",
        "wind_direction_10m",
        "wind_gusts_10m",
    ],
    wind_speed_unit: "ms",
    // `daily` is computed by the API over the days of this zone: with GMT they are not the user's days
    timezone: "auto",
    // all times in UTC whatever the zone is
    timeformat: "unixtime",
    // weather factors (pressure, temperature, humidity, wind) need all of yesterday and all of tomorrow
    past_hours: 48,
    forecast_hours: 72,
} as const;

export const openMeteo = {
    requestConfiguration,
};