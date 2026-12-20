import dayjs from "dayjs";
import { HourlyPoint } from "../hourlySeries";
import { calcDayTemperature } from "../temperature";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives °C */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

describe("calcDayTemperature", () => {
    it("compares the day mean with the previous day", () => {
        // yesterday +3 °C, today −4 °C: a 7-degree cold snap
        const points = hourly(48, i => (i < 24 ? 3 : -4));

        const day = calcDayTemperature(points, now);

        expect(day.day).toBe(now.format("YYYY-MM-DD"));
        expect(day.delta).toBeCloseTo(-7);
        expect(day.level).toBe("moderate");
        expect(day.previous?.mean).toBe(3);
    });

    it("has no level without the previous day", () => {
        const points = hourly(48, i => (i < 24 ? NaN : 1)).filter(p => Number.isFinite(p.value));

        const day = calcDayTemperature(points, now);

        expect(day.summary?.mean).toBe(1);
        expect(day.previous).toBeNull();
        expect(day.delta).toBeNull();
        expect(day.level).toBeNull();
    });

    it("uses the given thresholds", () => {
        const points = hourly(48, i => (i < 24 ? 0 : 3));

        expect(calcDayTemperature(points, now, { dayMeanChange: { moderate: 2, strong: 3 } }).level).toBe("strong");
    });
});
