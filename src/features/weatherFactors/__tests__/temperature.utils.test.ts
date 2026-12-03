import dayjs from "dayjs";
import { findCurrentPoint, HourlyPoint, toHourlyPoints } from "../utils/hourly.utils";
import { compareLevels, getFactorLevel, worseLevel } from "../utils/levels.utils";
import {
    calcDayTemperature, calcTemperatureOutlook, formatTemperature, formatTemperatureDelta,
    getTemperatureDirection, MIN_HOURS_PER_DAY, summarizeRange,
} from "../utils/temperature.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives °C */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

describe("hourly utils", () => {
    it("reads Open-Meteo GMT times as UTC and skips hours without a value", () => {
        expect(toHourlyPoints(
            ["2026-12-02T21:00", "2026-12-02T20:00", "2026-12-02T22:00"],
            [-1.5, 2, null],
        )).toEqual([
            { time: Date.parse("2026-12-02T20:00:00Z"), value: 2 },
            { time: Date.parse("2026-12-02T21:00:00Z"), value: -1.5 },
        ]);
    });

    it("finds the hour that has started last", () => {
        const points = hourly(48, i => i);

        expect(findCurrentPoint(points, now.valueOf())?.time).toBe(todayStart + 10 * HOUR);
        expect(findCurrentPoint(points, todayStart - 48 * HOUR)).toBeUndefined();
    });
});

describe("levels", () => {
    it("rates a change by its absolute value", () => {
        const thresholds = { moderate: 6, strong: 10 };
        expect(getFactorLevel(5.9, thresholds)).toBe("calm");
        expect(getFactorLevel(-6, thresholds)).toBe("moderate");
        expect(getFactorLevel(10, thresholds)).toBe("strong");
    });

    it("picks the worse level and treats null as no data", () => {
        expect(worseLevel("calm", "strong")).toBe("strong");
        expect(worseLevel(null, "moderate")).toBe("moderate");
        expect(worseLevel(null, null)).toBeNull();
        expect(compareLevels("moderate", "calm")).toBeGreaterThan(0);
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

describe("calcTemperatureOutlook", () => {
    it("splits today and tomorrow by local midnight", () => {
        // yesterday and today 10 °C, tomorrow 21 °C: a sharp warming
        const points = hourly(72, i => (i < 48 ? 10 : 21));

        const { today, tomorrow } = calcTemperatureOutlook(points, now);

        expect(today.level).toBe("calm");
        expect(tomorrow.day).toBe(now.add(1, "day").format("YYYY-MM-DD"));
        expect(tomorrow.delta).toBeCloseTo(11);
        expect(tomorrow.level).toBe("strong");
    });
});

describe("temperature formatting", () => {
    it("formats values and changes", () => {
        expect(formatTemperature(2.4)).toBe("2°");
        expect(formatTemperature(-0.4)).toBe("0°");
        expect(formatTemperature(-3.6)).toBe("−4°");
        expect(formatTemperatureDelta(-6.24)).toBe("−6.2°");
        expect(formatTemperatureDelta(3)).toBe("+3.0°");
        expect(formatTemperatureDelta(0.01)).toBe("0°");
    });

    it("tells warming from cooling", () => {
        expect(getTemperatureDirection(1)).toBe("warming");
        expect(getTemperatureDirection(-1)).toBe("cooling");
        expect(getTemperatureDirection(0)).toBeNull();
    });
});
