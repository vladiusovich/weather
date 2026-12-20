import { MeteoData } from "./types/models/MeteoData";
import { MeteoRequest } from "@appTypes/weather/MeteoRequest";
import { MeteoResponse } from "@appTypes/weather/MeteoResponse";
import { openMeteo } from "./openMeteo.constants";
import { toHourlyTimes, toPlaceDay, toUtcTime } from "./utils/openMeteoTime";
import OpenMeteoApi from "@api/rest/openMeteo/OpenMeteoApi";

class OpenMeteoService {
    constructor(private openMeteoApi: OpenMeteoApi) { }

    public async fetch(request: MeteoRequest): Promise<MeteoData | null> {
        const data = await this.openMeteoApi.fetchData({
            ...openMeteo.requestConfiguration,
            ...request,
        });

        return this.mapResponse(data);
    }

    // eslint-disable-next-line class-methods-use-this
    private mapResponse(response: MeteoResponse | null): MeteoData | null {
        if (!response) {
            return null;
        }

        const utcOffset = response.utc_offset_seconds ?? 0;
        const toSunTimes = (times: (number | null)[] = []) => times.map(time => (time === null ? "" : toUtcTime(time)));

        // TODO
        return {
            latitude: response.latitude,
            longitude: response.longitude,
            timezone: response.timezone,

            current: response?.current ? {
                weatherCode: response?.current?.weather_code ?? undefined,
                temperature2m: response.current.temperature_2m ?? undefined,
                apparentTemperature: response.current.apparent_temperature ?? undefined,
                temperature2mMax: response.current?.temperature_2m_max ?? undefined,
                temperature2mMin: response.current?.temperature_2m_min ?? undefined,
                precipitation: response?.current?.precipitation ?? undefined,
                timezone: response.timezone
            } : undefined,

            daily: response.daily ? {
                time: (response.daily.time ?? []).map(day => toPlaceDay(day, utcOffset)),
                weatherCode: (response.daily.weather_code ?? []) as number[],
                precipitationProbabilityMean: (response.daily.precipitation_probability_mean ?? []) as number[],
                temperature2mMax: (response.daily.temperature_2m_max ?? []) as number[],
                temperature2mMin: (response.daily.temperature_2m_min ?? []) as number[],
                sunrise: toSunTimes(response.daily.sunrise),
                sunset: toSunTimes(response.daily.sunset),
                daylightDuration: (response.daily?.daylight_duration ?? []) as unknown as number[]
            } : undefined,

            hourly: response.hourly ? {
                time: toHourlyTimes(response.hourly.time ?? [], utcOffset),
                weatherCode: (response.hourly.weather_code ?? []) as number[],
                apparentTemperature: (response.hourly.apparent_temperature ?? []) as number[],
                temperature2mMax: (response.hourly.temperature_2m_max ?? []) as number[],
                temperature2mMin: (response.hourly.temperature_2m_min ?? []) as number[],
                temperature2m: (response.hourly.temperature_2m ?? []) as number[],
                relativeHumidity2m: (response.hourly.relative_humidity_2m ?? []) as number[],
                dewPoint2m: (response.hourly.dew_point_2m ?? []) as number[],
                precipitationProbability: (response.hourly.precipitation_probability ?? []) as number[],
                pressureMsl: (response.hourly.pressure_msl ?? []) as number[],
                surfacePressure: (response.hourly.surface_pressure ?? []) as number[],
                windSpeed10m: response.hourly.wind_speed_10m ?? [],
                windDirection10m: response.hourly.wind_direction_10m ?? [],
                windGusts10m: response.hourly.wind_gusts_10m ?? [],
            } : undefined,

            currentUnits: response.current_units ? {
                weatherCode: response.current_units.weather_code,
                apparentTemperature: response.current_units.apparent_temperature,
                temperature2mMax: response.current_units.temperature_2m_max,
                temperature2mMin: response.current_units.temperature_2m_min
            } : undefined,

            dailyUnits: response.daily_units ? {
                weatherCode: response.daily_units.weather_code,
                precipitationProbabilityMean: response.daily_units.precipitation_probability_mean,
                temperature2mMax: response.daily_units.temperature_2m_max,
                temperature2mMin: response.daily_units.temperature_2m_min,
            } : undefined,

            hourlyUnits: response.hourly_units ? {
                weatherCode: response.hourly_units.weather_code,
                apparentTemperature: response.hourly_units.apparent_temperature,
                temperature2mMax: response.hourly_units.temperature_2m_max,
                temperature2mMin: response.hourly_units.temperature_2m_min,
                temperature2m: response.hourly_units.temperature_2m,
                relativeHumidity2m: response.hourly_units.relative_humidity_2m,
                dewPoint2m: response.hourly_units.dew_point_2m,
                precipitationProbability: response.hourly_units.precipitation_probability,
                pressureMsl: response.hourly_units.pressure_msl,
                surfacePressure: response.hourly_units.surface_pressure,
                windSpeed10m: response.hourly_units.wind_speed_10m,
                windDirection10m: response.hourly_units.wind_direction_10m,
                windGusts10m: response.hourly_units.wind_gusts_10m,
            } : undefined
        };
    }
}

export default OpenMeteoService;
