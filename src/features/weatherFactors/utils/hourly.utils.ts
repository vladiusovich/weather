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

/** The point of the current hour (the last one not later than `now`); points must be sorted by time */
export const findCurrentPoint = <T extends { time: number }>(points: T[], now: number): T | undefined => {
    let current: T | undefined;
    for (const p of points) {
        if (p.time > now) break;
        current = p;
    }
    return current;
};
