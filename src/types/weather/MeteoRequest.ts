import { LocationCoords } from "../LocationCoords";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const weatherVariables = [
    "temperature_2m",
    "relative_humidity_2m",
    "dew_point_2m",
    "temperature_2m_max",
    "temperature_2m_min",
    "apparent_temperature",
    "precipitation",
    "precipitation_sum",
    "weather_code",
    "pressure_msl",
    "precipitation_probability_mean",
    "precipitation_probability",
    "surface_pressure",
    "apparent_temperature_max",
    "apparent_temperature_min",
    "sunrise",
    "sunset",
    "daylight_duration",
    "wind_speed_10m",
    "wind_direction_10m",
    "wind_gusts_10m",
] as const;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const weatherPeriods = ["current", "daily", "hourly"] as const;

export type WeatherVariable = (typeof weatherVariables)[number];

export type WeatherPeriod = (typeof weatherPeriods)[number];

export type WeatherPeriodsRequest = Partial<{
    [key in WeatherPeriod]: WeatherVariable[] | null;
}>;

/** Hourly range around now; `daily` is not affected (unlike `past_days`/`forecast_days`) */
export type HourlyRangeRequest = {
    past_hours?: number;
    forecast_hours?: number;
};

export type UnitsRequest = {
    /** km/h without it */
    wind_speed_unit?: "ms";
};

export type TimeRequest = {
    /** Zone of the days in `daily`; "auto" is the zone of the place, GMT without it */
    timezone?: string;
    /** Epoch seconds in UTC; without it times are strings in `timezone`, with no offset */
    timeformat?: "unixtime";
};

export type MeteoRequest = TimeRequest &
    WeatherPeriodsRequest &
    HourlyRangeRequest &
    UnitsRequest &
    LocationCoords;
