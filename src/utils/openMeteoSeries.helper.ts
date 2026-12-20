import { HourlyPoint } from "@domain/factors/hourlySeries";
import { PollenSeries } from "@domain/factors/pollen";
import { POLLEN_TYPES, PollenType } from "@domain/factors/pollenType";

/**
 * Open-Meteo hourly series (requested with timezone=GMT, times like "2026-12-02T20:00" without an offset)
 * to points sorted by time; hours without a value are skipped.
 */
export const toHourlyPoints = (time: string[], values: (number | null | undefined)[]): HourlyPoint[] =>
    time
        .map((t, i) => ({ time: Date.parse(`${t}:00Z`), value: values[i] }))
        .filter((p): p is HourlyPoint => Number.isFinite(p.time) && typeof p.value === "number" && Number.isFinite(p.value))
        .sort((a, b) => a.time - b.time);

/** Hourly pollen of every type as points; a type the API didn't return has none */
export const toPollenSeries = (time: string[], pollen?: Record<PollenType, (number | null)[]>): PollenSeries =>
    Object.fromEntries(POLLEN_TYPES.map(type => [type, toHourlyPoints(time, pollen?.[type] ?? [])])) as PollenSeries;
