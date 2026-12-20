import { Dayjs } from "dayjs";
import { RangeSummary, summarizeRange } from "@domain/factors/hourlySeries";
import { toHourlyPoints } from "@utils/openMeteoSeries.helper";
import { getWindDirection, normalizeDegrees } from "@utils/wind.helper";

export type WindHour = {
    /** Start of the hour, epoch ms */
    time: number;
    /** Mean speed at 10 m, m/s */
    speed: number;
    /** Strongest gust, m/s */
    gust: number | null;
    /** Where the wind blows from, degrees; null when it is calm or unknown */
    direction: number | null;
};

export type DayWind = {
    speed: RangeSummary;
    /** The day's strongest gust and its hour */
    gust: { value: number; time: number } | null;
    /** Prevailing direction the wind blows from, degrees */
    direction: number | null;
};

/** Lower limits of Beaufort numbers 1–12, m/s */
const BEAUFORT_LIMITS = [0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];

/** Beaufort number 0–12 of a mean speed (not of a gust), m/s */
export const toBeaufort = (speed: number): number => BEAUFORT_LIMITS.filter(limit => speed >= limit).length;

type Values = (number | null)[];

/** Open-Meteo hourly series to hours sorted by time; hours without a speed are skipped */
export const toWindHours = (
    time: string[],
    series: { speed: Values; gust: Values; direction: Values },
): WindHour[] => {
    const byTime = (values: Values) => new Map(toHourlyPoints(time, values).map(p => [p.time, p.value]));
    const gusts = byTime(series.gust);
    const directions = byTime(series.direction);

    return toHourlyPoints(time, series.speed).map(({ time: hour, value: speed }) => ({
        time: hour,
        speed,
        gust: gusts.get(hour) ?? null,
        direction: getWindDirection(speed, directions.get(hour)),
    }));
};

/**
 * Mean direction, degrees: hours are added up as vectors, so 350° and 10° give 0° and not 180°,
 * and a strong wind counts more than a light one. Null when nothing prevails.
 */
export const calcPrevailingDirection = (hours: WindHour[]): number | null => {
    let x = 0;
    let y = 0;
    let total = 0;

    for (const { speed, direction } of hours) {
        if (direction === null) continue;
        const angle = (direction * Math.PI) / 180;
        x += speed * Math.sin(angle);
        y += speed * Math.cos(angle);
        total += speed;
    }

    // opposite winds cancel out: what is left of the sum points nowhere in particular
    if (total === 0 || Math.hypot(x, y) / total < 0.1) return null;

    return normalizeDegrees((Math.atan2(x, y) * 180) / Math.PI);
};

/** Wind of one local day (`day` is any moment of it); null when most of its hours are missing */
export const calcDayWind = (hours: WindHour[], day: Dayjs): DayWind | null => {
    const start = day.startOf("day").valueOf();
    const end = day.startOf("day").add(1, "day").valueOf();
    const speed = summarizeRange(hours.map(h => ({ time: h.time, value: h.speed })), start, end);
    if (!speed) return null;

    const dayHours = hours.filter(h => h.time >= start && h.time < end);
    let gust: DayWind["gust"] = null;
    for (const h of dayHours) {
        if (h.gust !== null && (!gust || h.gust > gust.value)) {
            gust = { value: h.gust, time: h.time };
        }
    }

    return { speed, gust, direction: calcPrevailingDirection(dayHours) };
};

/** From the current hour to the end of tomorrow, by the local calendar of `now` */
export const selectUpcomingHours = (hours: WindHour[], now: Dayjs): WindHour[] => {
    const start = now.startOf("hour").valueOf();
    const end = now.startOf("day").add(2, "day").valueOf();
    return hours.filter(h => h.time >= start && h.time < end);
};
