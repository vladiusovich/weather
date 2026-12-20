import dayjs from "dayjs";
import { HourlyPoint } from "../hourlySeries";
import { calcDayDewPoint, DEFAULT_HUMIDITY_THRESHOLDS } from "../humidity";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

describe("calcDayDewPoint", () => {
    it("rates the day by its highest dew point", () => {
        // yesterday 25 °C does not count; today 14 °C with one hour of 16 °C
        const dewPoint = hourly(48, i => (i < 24 ? 25 : i === 40 ? 16 : 14));

        const day = calcDayDewPoint(dewPoint, now);

        expect(day.summary?.max).toBe(16);
        expect(day.level).toBe("moderate");
    });

    it("has no level without most hours of the day", () => {
        expect(calcDayDewPoint(hourly(24 + 10, () => 22), now)).toEqual({ summary: null, level: null });
    });

    it("uses the given thresholds", () => {
        expect(calcDayDewPoint(hourly(48, () => 12), now, { dewPoint: { moderate: 10, strong: 12 } }).level).toBe("strong");
    });

    it("keeps the documented thresholds", () => {
        expect(DEFAULT_HUMIDITY_THRESHOLDS.dewPoint).toEqual({ moderate: 16, strong: 21 });
    });
});
