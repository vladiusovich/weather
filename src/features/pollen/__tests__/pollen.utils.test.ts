import dayjs from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { PollenSeries } from "@domain/factors/pollen";
import { POLLEN_TYPES } from "@domain/factors/pollenType";
import { activePollenTypes, calcPollenOutlook, formatPollen } from "../utils/pollen.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-05-04T10:30:00");
const todayStart = now.startOf("day").valueOf();
const start = todayStart - 24 * HOUR;

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] =>
    Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));

/** Every type zero for yesterday, today and tomorrow unless overridden */
const makeSeries = (overrides: Partial<PollenSeries> = {}): PollenSeries => ({
    ...(Object.fromEntries(POLLEN_TYPES.map(t => [t, hourly(72, () => 0)])) as PollenSeries),
    ...overrides,
});

describe("calcPollenOutlook", () => {
    it("rates today and tomorrow separately", () => {
        const birch = hourly(72, i => (i >= 48 ? 100 : 0));

        const { today, tomorrow } = calcPollenOutlook(makeSeries({ birch }), now);

        expect(today.level).toBeNull();
        expect(tomorrow.level).toBe("strong");
        expect(tomorrow.day).toBe(now.add(1, "day").format("YYYY-MM-DD"));
    });
});

describe("activePollenTypes", () => {
    it("is empty in a season without pollen", () => {
        expect(activePollenTypes(makeSeries())).toEqual([]);
    });

    it("lists the types with at least one grain at some hour", () => {
        const series = makeSeries({ grass: hourly(72, i => (i === 60 ? 3 : 0)), alder: hourly(72, () => 0.5) });

        expect(activePollenTypes(series)).toEqual(["grass"]);
    });
});

describe("formatPollen", () => {
    it("keeps one decimal only for small values", () => {
        expect(formatPollen(4.26)).toBe("4.3");
        expect(formatPollen(123.4)).toBe("123");
    });
});
