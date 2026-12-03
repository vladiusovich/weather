import { Dayjs } from "dayjs";

/** How strong a pressure change is for a weather-sensitive person */
export type PressureLevel = "calm" | "moderate" | "strong";

export const PRESSURE_LEVELS: readonly PressureLevel[] = ["calm", "moderate", "strong"];

/** Hourly pressure value: `time` is epoch ms, `pressure` is hPa (sea level) */
export type PressurePoint = { time: number; pressure: number };

/** Change (hPa, either sign) from which a level starts */
export type LevelThresholds = { moderate: number; strong: number };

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
    level: PressureLevel;
};

export type DayPressure = {
    /** Local day, YYYY-MM-DD */
    day: string;
    change24h: PressureChange | null;
    change3h: PressureChange | null;
    /** The worse of the two; null when there is no data for the day */
    level: PressureLevel | null;
};

const HOUR_MS = 3_600_000;

/**
 * Open-Meteo hourly series (requested with timezone=GMT, times like "2026-12-02T20:00" without an offset)
 * to points sorted by time; hours without a value are skipped.
 */
export const toPressurePoints = (time: string[], pressure: (number | null | undefined)[]): PressurePoint[] =>
    time
        .map((t, i) => ({ time: Date.parse(`${t}:00Z`), pressure: pressure[i] }))
        .filter((p): p is PressurePoint => Number.isFinite(p.time) && typeof p.pressure === "number" && Number.isFinite(p.pressure))
        .sort((a, b) => a.time - b.time);

export const getPressureLevel = (delta: number, thresholds: LevelThresholds): PressureLevel => {
    const abs = Math.abs(delta);
    if (abs >= thresholds.strong) return "strong";
    if (abs >= thresholds.moderate) return "moderate";
    return "calm";
};

const worseLevel = (a: PressureLevel | null, b: PressureLevel | null): PressureLevel | null => {
    if (a === null) return b;
    if (b === null) return a;
    return PRESSURE_LEVELS.indexOf(a) >= PRESSURE_LEVELS.indexOf(b) ? a : b;
};

/**
 * The largest change (by absolute value) over `windowHours` among the changes that end in [start, end).
 * The window may begin before `start`: today's first hours are compared with yesterday.
 */
export const findMaxChange = (
    points: PressurePoint[],
    windowHours: number,
    start: number,
    end: number,
    thresholds: LevelThresholds,
): PressureChange | null => {
    const byTime = new Map(points.map(p => [p.time, p.pressure]));
    const windowMs = windowHours * HOUR_MS;
    let best: Omit<PressureChange, "level"> | null = null;

    for (const p of points) {
        if (p.time < start || p.time >= end) continue;

        const before = byTime.get(p.time - windowMs);
        if (before === undefined) continue;

        const delta = p.pressure - before;
        if (!best || Math.abs(delta) > Math.abs(best.delta)) {
            best = { delta, from: p.time - windowMs, to: p.time };
        }
    }

    return best ? { ...best, level: getPressureLevel(best.delta, thresholds) } : null;
};

/** Pressure changes of one local day (`day` is any moment of it) */
export const calcDayPressure = (
    points: PressurePoint[],
    day: Dayjs,
    thresholds: PressureThresholds = DEFAULT_PRESSURE_THRESHOLDS,
): DayPressure => {
    const start = day.startOf("day");
    const startMs = start.valueOf();
    const endMs = start.add(1, "day").valueOf();

    const change24h = findMaxChange(points, 24, startMs, endMs, thresholds.change24h);
    const change3h = findMaxChange(points, 3, startMs, endMs, thresholds.change3h);

    return {
        day: start.format("YYYY-MM-DD"),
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
    if (change3h && (!change24h || PRESSURE_LEVELS.indexOf(change3h.level) > PRESSURE_LEVELS.indexOf(change24h.level))) {
        return { window: "3h", change: change3h };
    }
    return change24h ? { window: "24h", change: change24h } : null;
};

/** Today and tomorrow, by the local calendar of `now` */
export const calcPressureOutlook = (
    points: PressurePoint[],
    now: Dayjs,
    thresholds: PressureThresholds = DEFAULT_PRESSURE_THRESHOLDS,
): { today: DayPressure; tomorrow: DayPressure } => ({
    today: calcDayPressure(points, now, thresholds),
    tomorrow: calcDayPressure(points, now.add(1, "day"), thresholds),
});

/** The point of the current hour (the last one not later than `now`) */
export const findCurrentPressure = (points: PressurePoint[], now: number): PressurePoint | undefined => {
    let current: PressurePoint | undefined;
    for (const p of points) {
        if (p.time > now) break;
        current = p;
    }
    return current;
};
