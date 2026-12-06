/** One hourly value of a weather series: `time` is epoch ms */
export type HourlyPoint = { time: number; value: number };

/**
 * Open-Meteo hourly series (requested with timezone=GMT, times like "2026-12-02T20:00" without an offset)
 * to points sorted by time; hours without a value are skipped.
 */
export const toHourlyPoints = (time: string[], values: (number | null | undefined)[]): HourlyPoint[] =>
    time
        .map((t, i) => ({ time: Date.parse(`${t}:00Z`), value: values[i] }))
        .filter((p): p is HourlyPoint => Number.isFinite(p.time) && typeof p.value === "number" && Number.isFinite(p.value))
        .sort((a, b) => a.time - b.time);

/**
 * A day counts only with most of its hours: a mean of a few night hours would look like a change.
 * 18 of 24 also accepts days of 23 and 25 hours when clocks change.
 */
export const MIN_HOURS_PER_DAY = 18;

export type RangeSummary = { mean: number; min: number; max: number };

/** Mean, min and max over the points in [start, end); null with fewer than `MIN_HOURS_PER_DAY` points */
export const summarizeRange = (points: HourlyPoint[], start: number, end: number): RangeSummary | null => {
    const values = points.filter(p => p.time >= start && p.time < end).map(p => p.value);
    if (values.length < MIN_HOURS_PER_DAY) return null;

    return {
        mean: values.reduce((sum, v) => sum + v, 0) / values.length,
        min: Math.min(...values),
        max: Math.max(...values),
    };
};

/** The point of the current hour (the last one not later than `now`); points must be sorted by time */
export const findCurrentPoint = <T extends { time: number }>(points: T[], now: number): T | undefined => {
    let current: T | undefined;
    for (const p of points) {
        if (p.time > now) break;
        current = p;
    }
    return current;
};

/**
 * Y range from 0 to the highest value (rounded up), for values that can't be negative (pollutants, pollen):
 * an axis from 0 shows how much there is, not only how it changes. At least [0, `minTop`].
 */
export const zeroBasedDomain = (series: HourlyPoint[][], minTop: number = 1): [number, number] => {
    const highest = series.reduce((max, points) => points.reduce((m, p) => Math.max(m, p.value), max), minTop);
    return [0, Math.ceil(highest)];
};
