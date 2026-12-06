import dayjs from "dayjs";
import {
    findCurrentPoint, HourlyPoint, MIN_HOURS_PER_DAY, summarizeRange, toHourlyPoints, zeroBasedDomain,
} from "../hourlySeries.helper";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

describe("toHourlyPoints", () => {
    it("reads Open-Meteo GMT times as UTC and skips hours without a value", () => {
        expect(toHourlyPoints(
            ["2026-12-02T21:00", "2026-12-02T20:00", "2026-12-02T22:00"],
            [-1.5, 2, null],
        )).toEqual([
            { time: Date.parse("2026-12-02T20:00:00Z"), value: 2 },
            { time: Date.parse("2026-12-02T21:00:00Z"), value: -1.5 },
        ]);
    });
});

describe("findCurrentPoint", () => {
    it("finds the hour that has started last", () => {
        const points = hourly(48, i => i);

        expect(findCurrentPoint(points, now.valueOf())?.time).toBe(todayStart + 10 * HOUR);
        expect(findCurrentPoint(points, todayStart - 48 * HOUR)).toBeUndefined();
    });
});

describe("summarizeRange", () => {
    it("gives mean, min and max of the hours inside the range", () => {
        const points = hourly(48, i => (i < 24 ? 0 : i - 24));

        expect(summarizeRange(points, todayStart, todayStart + 24 * HOUR)).toEqual({ mean: 11.5, min: 0, max: 23 });
    });

    it("needs most hours of the day", () => {
        const points = hourly(24 + MIN_HOURS_PER_DAY - 1, () => 5);

        expect(summarizeRange(points, todayStart, todayStart + 24 * HOUR)).toBeNull();
    });
});

describe("zeroBasedDomain", () => {
    it("runs from 0 to the highest value of all series, rounded up", () => {
        expect(zeroBasedDomain([hourly(3, i => i * 10.2), hourly(2, () => 7)])).toEqual([0, 21]);
    });

    it("is at least [0, minTop]", () => {
        expect(zeroBasedDomain([hourly(3, () => 0)], 10)).toEqual([0, 10]);
        expect(zeroBasedDomain([])).toEqual([0, 1]);
    });
});
