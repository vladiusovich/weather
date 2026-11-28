import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import type { TFunction } from "i18next";

dayjs.extend(utc);

export type SolarDay = {
    key: string;
    /** Local sunrise / sunset */
    sunrise: Dayjs;
    sunset: Dayjs;
    /** Daylight duration, seconds */
    daylight: number;
    /** Difference with the previous day, seconds (null for the first day) */
    delta: number | null;
    isToday: boolean;
};

const MINUTES_IN_DAY = 24 * 60;

type RawDay = { time: string; sunrise?: string | number; sunset?: string | number };

/**
 * API returns sunrise/sunset in GMT without offset → parse as UTC, show in local time.
 */
export const toSolarDays = (daily: RawDay[], now: Dayjs = dayjs()): SolarDay[] => {
    const days = daily
        .filter(d => d.sunrise && d.sunset)
        .map(d => {
            const sunrise = dayjs.utc(String(d.sunrise)).local();
            const sunset = dayjs.utc(String(d.sunset)).local();
            return {
                key: d.time,
                sunrise,
                sunset,
                daylight: sunset.diff(sunrise, "second"),
                isToday: sunrise.isSame(now, "day"),
            };
        })
        .filter(d => d.sunrise.isValid() && d.sunset.isValid());

    return days.map((d, i) => ({
        ...d,
        delta: i > 0 ? d.daylight - days[i - 1].daylight : null,
    }));
};

/** Position of a moment within a local day, 0..1 */
export const dayFraction = (d: Dayjs): number => {
    return (d.hour() * 60 + d.minute()) / MINUTES_IN_DAY;
};

const splitSeconds = (seconds: number) => {
    const total = Math.max(0, Math.round(seconds / 60));
    return { h: Math.floor(total / 60), m: total % 60 };
};

export const formatDuration = (t: TFunction, seconds: number, short = false): string => {
    return t(short ? "meteo.solar.durationShort" : "meteo.solar.duration", splitSeconds(seconds));
};

export const formatDelta = (t: TFunction, seconds: number): string => {
    const sign = seconds > 0 ? "+" : "−";
    const abs = Math.abs(seconds);

    if (abs < 1) {
        return t("meteo.solar.noChange");
    }
    if (abs < 60) {
        return t("meteo.solar.deltaSeconds", { sign, s: Math.round(abs) });
    }
    return t("meteo.solar.deltaMinutes", { sign, m: Math.round(abs / 60) });
};
