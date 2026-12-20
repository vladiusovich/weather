import { HourlyMeteoData } from "@services/weather/types/models/HourlyMeteoData";

/** How many hours the hourly forecast shows, the current one included */
export const HOURLY_FORECAST_LIMIT = 24;

const HOUR_MS = 3_600_000;

export interface UpcomingHour {
    /** UTC without a suffix, as in the weather models */
    time: string;
    isCurrent: boolean;
    weatherCode?: number;
    temperature?: number;
    apparentTemperature?: number;
    precipitationProbability?: number;
    windSpeed?: number | null;
    windDirection?: number | null;
}

/** Start of the hour that contains the moment, epoch ms */
export const getHourStart = (now: number): number => Math.floor(now / HOUR_MS) * HOUR_MS;

/** The current hour and the next ones. Past hours are never shown: an old forecast gives fewer hours or none */
export const getUpcomingHours = (hourly: HourlyMeteoData | undefined, now: number): UpcomingHour[] => {
    if (!hourly) return [];

    const hourStart = getHourStart(now);

    return hourly.time
        .map((time, index) => ({ time, index, start: Date.parse(`${time}:00Z`) }))
        .filter(({ start }) => start >= hourStart)
        .slice(0, HOURLY_FORECAST_LIMIT)
        .map(({ time, index, start }) => ({
            time,
            isCurrent: start === hourStart,
            weatherCode: hourly.weatherCode[index],
            temperature: hourly.temperature2m[index],
            apparentTemperature: hourly.apparentTemperature[index],
            precipitationProbability: hourly.precipitationProbability[index],
            windSpeed: hourly.windSpeed10m[index],
            windDirection: hourly.windDirection10m[index],
        }));
};
