import { WeatherPeriod, WeatherVariable } from "./MeteoRequest";

/** Epoch seconds, see `timeformat` of the request */
type Time<T> = {
    time: T;
};

export type CurrentWeatherData = Partial<
    Record<WeatherVariable, number | null>
> &
    Time<number>;

export type HourlyWeatherData = Partial<
    Record<WeatherVariable, (number | null)[]>
> &
    Time<number[]>;

export type DailyWeatherData = Partial<
    Record<WeatherVariable, (number | null)[]>
> &
    Time<number[]>;

export type WeatherPeriodsUnitsType = `${WeatherPeriod}_units`;

export type WeatherUnitsResponse = Partial<{
    [key in WeatherPeriodsUnitsType]: Partial<Record<WeatherVariable, string>>;
}>;

export type MeteoResponse = {
    current?: CurrentWeatherData;
    hourly?: HourlyWeatherData,
    daily?: DailyWeatherData;
    latitude: number;
    longitude: number;
    timezone?: string;
    utc_offset_seconds?: number;
} & WeatherUnitsResponse;
