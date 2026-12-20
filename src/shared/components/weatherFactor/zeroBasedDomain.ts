import { HourlyPoint } from "@domain/factors/hourlySeries";

/**
 * Y range from 0 to the highest value (rounded up), for values that can't be negative (pollutants, pollen):
 * an axis from 0 shows how much there is, not only how it changes. At least [0, `minTop`].
 */
export const zeroBasedDomain = (series: HourlyPoint[][], minTop: number = 1): [number, number] => {
    const highest = series.reduce((max, points) => points.reduce((m, p) => Math.max(m, p.value), max), minTop);
    return [0, Math.ceil(highest)];
};
