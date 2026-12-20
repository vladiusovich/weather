import { HourlyPoint } from "@domain/factors/hourlySeries";

/**
 * Open-Meteo hourly series (requested with timezone=GMT, times like "2026-12-02T20:00" without an offset)
 * to points sorted by time; hours without a value are skipped.
 */
export const toHourlyPoints = (time: string[], values: (number | null | undefined)[]): HourlyPoint[] =>
    time
        .map((t, i) => ({ time: Date.parse(`${t}:00Z`), value: values[i] }))
        .filter((p): p is HourlyPoint => Number.isFinite(p.time) && typeof p.value === "number" && Number.isFinite(p.value))
        .sort((a, b) => a.time - b.time);
