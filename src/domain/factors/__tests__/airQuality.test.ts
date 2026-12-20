import dayjs from "dayjs";
import { calcDayAqi } from "../airQuality";
import { HourlyPoint } from "../hourlySeries";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

describe("calcDayAqi", () => {
    it("rates the day by its worst hour", () => {
        // yesterday 90 does not count; today 30 with one hour of 60
        const aqi = hourly(48, i => (i < 24 ? 90 : i === 42 ? 60 : 30));

        const day = calcDayAqi(aqi, now);

        expect(day.summary?.max).toBe(60);
        expect(day.level).toBe("strong");
    });

    it("is calm up to the fair band and moderate from 40", () => {
        expect(calcDayAqi(hourly(48, () => 39), now).level).toBe("calm");
        expect(calcDayAqi(hourly(48, () => 40), now).level).toBe("moderate");
    });

    it("has no level without most hours of the day", () => {
        expect(calcDayAqi(hourly(24 + 10, () => 30), now)).toEqual({ summary: null, level: null });
    });
});
