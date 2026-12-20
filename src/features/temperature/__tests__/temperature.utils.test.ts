import dayjs from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { calcTemperatureOutlook, getTemperatureDirection } from "../utils/temperature.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives °C */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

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

describe("getTemperatureDirection", () => {
    it("tells warming from cooling", () => {
        expect(getTemperatureDirection(1)).toBe("warming");
        expect(getTemperatureDirection(-1)).toBe("cooling");
        expect(getTemperatureDirection(0)).toBeNull();
    });
});
