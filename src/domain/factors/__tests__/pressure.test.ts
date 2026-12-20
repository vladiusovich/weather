import dayjs from "dayjs";
import { HourlyPoint } from "../hourlySeries";
import { FactorLevel } from "../level";
import { calcDayPressure, DayPressure, findMaxChange, getMainChange, PressureChange } from "../pressure";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives hPa */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

const thresholds = { moderate: 5, strong: 8 };

describe("findMaxChange", () => {
    it("finds the largest change over the window that ends inside the range", () => {
        // flat 1015, then falls 1 hPa an hour from today 06:00 to 12:00 and stays at 1009
        const points = hourly(72, i => {
            const h = i - 24;
            if (h <= 6) return 1015;
            return 1015 - Math.min(h - 6, 6);
        });

        const change = findMaxChange(points, 3, todayStart, todayStart + 24 * HOUR, thresholds);

        expect(change).toMatchObject({ delta: -3, level: "calm" });
        expect(change!.to - change!.from).toBe(3 * HOUR);
        expect(change!.to).toBe(todayStart + 9 * HOUR);
    });

    it("compares the first hours of a day with the previous day", () => {
        // yesterday 1020, today from 00:00 1012
        const points = hourly(48, i => (i < 24 ? 1020 : 1012));

        const change = findMaxChange(points, 24, todayStart, todayStart + 24 * HOUR, thresholds);

        expect(change).toEqual({ delta: -8, from: todayStart - 24 * HOUR, to: todayStart, level: "strong" });
    });

    it("returns null when no hour has a value to compare with", () => {
        const points = hourly(10, () => 1010);

        expect(findMaxChange(points, 24, todayStart, todayStart + 24 * HOUR, thresholds)).toBeNull();
    });
});

describe("calcDayPressure", () => {
    it("takes the worse level of the 24-hour and 3-hour changes", () => {
        // slow rise of 0.25 hPa an hour: 6 hPa a day (moderate), 0.75 in 3 hours (calm)
        const points = hourly(72, i => 1000 + i * 0.25);

        const day = calcDayPressure(points, now);

        expect(day.day).toBe(now.format("YYYY-MM-DD"));
        expect(day.change24h?.level).toBe("moderate");
        expect(day.change3h?.level).toBe("calm");
        expect(day.level).toBe("moderate");
    });

    it("has no level without data", () => {
        expect(calcDayPressure([], now)).toEqual({
            day: now.format("YYYY-MM-DD"), change24h: null, change3h: null, level: null,
        });
    });

    it("uses the given thresholds", () => {
        const points = hourly(72, i => 1000 + i * 0.25);

        const day = calcDayPressure(points, now, {
            change24h: { moderate: 2, strong: 4 },
            change3h: { moderate: 3, strong: 6 },
        });

        expect(day.level).toBe("strong");
    });
});

describe("getMainChange", () => {
    const change = (delta: number, level: FactorLevel) => ({ delta, from: 0, to: 1, level });
    const day = (change24h: PressureChange | null, change3h: PressureChange | null): DayPressure =>
        ({ day: "2026-12-04", change24h, change3h, level: null });

    it("prefers the 24-hour change unless the 3-hour jump is rated worse", () => {
        expect(getMainChange(day(change(-6, "moderate"), change(-4, "moderate")))?.window).toBe("24h");
        expect(getMainChange(day(change(-4, "calm"), change(-4, "moderate")))?.window).toBe("3h");
    });

    it("falls back to whichever change exists", () => {
        expect(getMainChange(day(null, change(-1, "calm")))?.window).toBe("3h");
        expect(getMainChange(day(null, null))).toBeNull();
    });
});
