import dayjs, { Dayjs } from "dayjs";
import { GeoMagneticAlert, KpForecastPoint } from "@services/spaceWeather/types/KpForecast";

/** Kp is given per 3-hour slot */
export const SLOT_MS = 3 * 60 * 60 * 1000;
export const SLOTS_PER_DAY = 8;
const SLOT_MINUTES = 180;

/**
 * Kp slots start at 00, 03 ... 21 UTC, so in local time they are shifted by the zone offset:
 * minutes after local midnight when the first slot starts. 0 for UTC+3, 120 for UTC+2, 150 for UTC+5:30.
 */
export const getSlotShift = (utcOffsetMinutes: number): number =>
    ((utcOffsetMinutes % SLOT_MINUTES) + SLOT_MINUTES) % SLOT_MINUTES;

/** Column of a slot in a local day: 0..7 */
export const toSlotIndex = (minutesOfDay: number, utcOffsetMinutes: number): number =>
    Math.floor((minutesOfDay - getSlotShift(utcOffsetMinutes)) / SLOT_MINUTES);

/** Local start hours of the day's slots: "00", "03" ... for UTC+3; "02", "05" ... for UTC+2 */
export const getSlotLabels = (utcOffsetMinutes: number): string[] => {
    const shift = getSlotShift(utcOffsetMinutes);
    const pad = (n: number) => String(n).padStart(2, "0");

    return Array.from({ length: SLOTS_PER_DAY }, (_, i) => {
        const minutes = shift + i * SLOT_MINUTES;
        return minutes % 60 === 0 ? pad(minutes / 60) : `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
    });
};
/** Bulletins older than this are not shown as active */
const ALERT_MAX_AGE_MS = 72 * 60 * 60 * 1000;

const timeOf = (point: KpForecastPoint) => Date.parse(point.time);

/** The slot that contains `now`; falls back to the latest slot that already started */
export const findCurrentPoint = (points: KpForecastPoint[], now: number): KpForecastPoint | undefined => {
    let latestStarted: KpForecastPoint | undefined;

    for (const point of points) {
        const start = timeOf(point);
        if (start > now) break;
        latestStarted = point;
        if (now < start + SLOT_MS) return point;
    }

    return latestStarted;
};

/** Highest Kp among slots starting within [from, to); the earliest one wins a tie */
export const findPeak = (points: KpForecastPoint[], from: number, to: number): KpForecastPoint | undefined => {
    let peak: KpForecastPoint | undefined;

    for (const point of points) {
        const start = timeOf(point);
        if (start < from || start >= to) continue;
        if (!peak || point.kp > peak.kp) peak = point;
    }

    return peak;
};

export interface KpDay {
    /** Local date, "YYYY-MM-DD" */
    key: string;
    date: Dayjs;
    /** 8 local 3-hour slots in the order of `getSlotLabels`; null where there is no data */
    slots: (KpForecastPoint | null)[];
    maxKp: number;
    isToday: boolean;
}

/**
 * Splits points into local days starting `daysBack` days before today.
 * A slot is placed by its local start time shifted by the zone offset (see `getSlotShift`).
 */
export const groupByDay = (points: KpForecastPoint[], now: Dayjs, daysBack = 1): KpDay[] => {
    const from = now.startOf("day").subtract(daysBack, "day");
    const todayKey = now.format("YYYY-MM-DD");
    const days = new Map<string, KpDay>();

    for (const point of points) {
        const local = dayjs(point.time);
        if (local.isBefore(from)) continue;

        const key = local.format("YYYY-MM-DD");
        let day = days.get(key);
        if (!day) {
            day = {
                key,
                date: local.startOf("day"),
                slots: Array<KpForecastPoint | null>(SLOTS_PER_DAY).fill(null),
                maxKp: 0,
                isToday: key === todayKey,
            };
            days.set(key, day);
        }

        // the point's own offset: correct across a DST switch
        const slot = toSlotIndex(local.hour() * 60 + local.minute(), local.utcOffset());
        day.slots[slot] = point;
        day.maxKp = Math.max(day.maxKp, point.kp);
    }

    return [...days.values()].sort((a, b) => a.key.localeCompare(b.key));
};

/**
 * Newest storm watch, warning or alert (G1+) of the last 72 hours that was not cancelled later.
 * `alerts` must be sorted newest first, as the service returns them.
 */
export const getActiveStormAlert = (alerts: GeoMagneticAlert[], now: number): GeoMagneticAlert | undefined => {
    const cancelled = new Set<string>();

    for (const alert of alerts) {
        if (now - Date.parse(alert.issuedAt) > ALERT_MAX_AGE_MS) break;

        if (alert.kind === "cancel") {
            cancelled.add(alert.code);
            continue;
        }
        if (alert.kind === "summary" || alert.stormLevel === 0 || cancelled.has(alert.code)) continue;

        return alert;
    }

    return undefined;
};
