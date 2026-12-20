/**
 * Times of an Open-Meteo answer with `timeformat=unixtime` and `timezone=auto`:
 * epoch seconds in UTC, while the days are the days of the place.
 */

const SECONDS_IN_HOUR = 3600;

const toIso = (epochSeconds: number) => new Date(epochSeconds * 1000).toISOString();

/** UTC time without a suffix, "2026-12-02T20:00": the format of times in the app's weather models */
export const toUtcTime = (epochSeconds: number): string => toIso(epochSeconds).slice(0, 16);

/**
 * Hours of a series. The values are always for whole UTC hours, but the API labels them by the whole hours of
 * the place's zone and drops the rest of the offset: in India (UTC+5:30) the value for 18:00 comes as 17:30.
 */
export const toHourlyTimes = (epochSeconds: number[], utcOffsetSeconds: number): string[] => {
    // keeps the sign: −30 minutes for UTC−3:30
    const droppedOffset = utcOffsetSeconds % SECONDS_IN_HOUR;
    return epochSeconds.map(t => toUtcTime(t + droppedOffset));
};

/** Day of the place, "YYYY-MM-DD"; the API gives its midnight */
export const toPlaceDay = (midnightEpochSeconds: number, utcOffsetSeconds: number): string =>
    toIso(midnightEpochSeconds + utcOffsetSeconds).slice(0, 10);
