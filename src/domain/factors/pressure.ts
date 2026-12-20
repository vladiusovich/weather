import dayjs from "dayjs";
import { getDayBounds, toDayKey } from "@domain/time/localDay";
import { HourlyPoint } from "./hourlySeries";
import { compareLevels, FactorLevel, getFactorLevel, LevelThresholds, worseLevel } from "./level";

export type PressureThresholds = {
    /** Change over 24 hours: a general shift of the weather */
    change24h: LevelThresholds;
    /** Change over 3 hours: a sharp jump, e.g. a passing front */
    change3h: LevelThresholds;
};

/**
 * Starting point, not a medical norm: in meteorology ≥ 6 hPa (≈ 4.5 mm Hg) in 3 hours is a rapid change;
 * advice for weather-sensitive people usually calls ≥ 5–8 hPa (≈ 4–6 mm Hg) a day noticeable.
 * Kept as a parameter of the helpers, so personal thresholds can replace it later.
 */
export const DEFAULT_PRESSURE_THRESHOLDS: PressureThresholds = {
    change24h: { moderate: 5, strong: 8 },
    change3h: { moderate: 3, strong: 6 },
};

/** The largest change inside a day: `delta` = pressure at `to` minus pressure at `from` */
export type PressureChange = {
    delta: number;
    from: number;
    to: number;
    level: FactorLevel;
};

export type DayPressure = {
    /** Local day, YYYY-MM-DD */
    day: string;
    change24h: PressureChange | null;
    change3h: PressureChange | null;
    /** The worse of the two; null when there is no data for the day */
    level: FactorLevel | null;
};

const HOUR_MS = 3_600_000;

/**
 * The largest change (by absolute value) over `windowHours` among the changes that end in [start, end).
 * The window may begin before `start`: today's first hours are compared with yesterday.
 */
export const findMaxChange = (
    points: HourlyPoint[],
    windowHours: number,
    start: number,
    end: number,
    thresholds: LevelThresholds,
): PressureChange | null => {
    const byTime = new Map(points.map(p => [p.time, p.value]));
    const windowMs = windowHours * HOUR_MS;
    let best: Omit<PressureChange, "level"> | null = null;

    for (const p of points) {
        if (p.time < start || p.time >= end) continue;

        const before = byTime.get(p.time - windowMs);
        if (before === undefined) continue;

        const delta = p.value - before;
        if (!best || Math.abs(delta) > Math.abs(best.delta)) {
            best = { delta, from: p.time - windowMs, to: p.time };
        }
    }

    return best ? { ...best, level: getFactorLevel(best.delta, thresholds) } : null;
};

/** Pressure changes of one local day (`day` is any moment of it); points are hourly sea-level pressure, hPa */
export const calcDayPressure = (
    points: HourlyPoint[],
    day: dayjs.ConfigType,
    thresholds: PressureThresholds = DEFAULT_PRESSURE_THRESHOLDS,
): DayPressure => {
    const { start, end } = getDayBounds(day);
    const change24h = findMaxChange(points, 24, start, end, thresholds.change24h);
    const change3h = findMaxChange(points, 3, start, end, thresholds.change3h);

    return {
        day: toDayKey(day),
        change24h,
        change3h,
        level: worseLevel(change24h?.level ?? null, change3h?.level ?? null),
    };
};

export type ChangeWindow = "24h" | "3h";

/**
 * The change that explains the day's level, for a one-line summary:
 * the 3-hour jump when it is rated worse than the 24-hour change, otherwise the 24-hour change.
 */
export const getMainChange = (day: DayPressure): { window: ChangeWindow; change: PressureChange } | null => {
    const { change24h, change3h } = day;
    if (change3h && (!change24h || compareLevels(change3h.level, change24h.level) > 0)) {
        return { window: "3h", change: change3h };
    }
    return change24h ? { window: "24h", change: change24h } : null;
};
