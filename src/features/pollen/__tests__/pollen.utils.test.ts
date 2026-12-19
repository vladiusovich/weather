import dayjs from "dayjs";
import { HourlyPoint } from "@utils/hourlySeries.helper";
import { POLLEN_TYPES, PollenType } from "@services/airQuality/types/AirQualityData";
import {
    activePollenTypes, calcDayPollen, calcPollenOutlook, formatPollen, hasPollenData, PollenSeries,
} from "../utils/pollen.utils";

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

const emptySeries = Object.fromEntries(POLLEN_TYPES.map(t => [t, []])) as unknown as PollenSeries;

describe("calcDayPollen", () => {
    it("rates each type by its daily mean, worst first", () => {
        const series = makeSeries({
            // today: birch 60 with a peak of 300 at 14:00
            birch: hourly(72, i => (i === 38 ? 300 : 60 - 240 / 23)),
            // grass 12 all day: moderate
            grass: hourly(72, () => 12),
            // mugwort 0.4: in the air, but below one grain
            mugwort: hourly(72, () => 0.4),
        });

        const day = calcDayPollen(series, now);

        expect(day.day).toBe(now.format("YYYY-MM-DD"));
        expect(day.level).toBe("moderate");
        expect(day.types.map(d => d.type)).toEqual(["birch", "grass"]);
        expect(day.types[0].mean).toBeCloseTo(60);
        expect(day.types[0].peak).toBe(300);
        expect(day.types[0].peakHour).toBe(todayStart + 14 * HOUR);
        expect(day.main?.type).toBe("birch");
    });

    it("is high from the strong threshold of a type", () => {
        const day = calcDayPollen(makeSeries({ ragweed: hourly(72, () => 25) }), now);

        expect(day.level).toBe("strong");
        expect(day.main?.type).toBe("ragweed");
    });

    it("picks the type closest to its own high threshold on the same level", () => {
        // both moderate: grass 40 of 50, birch 40 of 80
        const day = calcDayPollen(makeSeries({ birch: hourly(72, () => 40), grass: hourly(72, () => 40) }), now);

        expect(day.main?.type).toBe("grass");
    });

    it("has no rating with no pollen in the air", () => {
        const day = calcDayPollen(makeSeries(), now);

        expect(day.level).toBeNull();
        expect(day.types).toEqual([]);
        expect(day.main).toBeNull();
    });

    it("is low with a little pollen in the air", () => {
        const day = calcDayPollen(makeSeries({ birch: hourly(72, () => 2) }), now);

        expect(day.level).toBe("calm");
        expect(day.main?.type).toBe("birch");
    });

    it("has no rating without data", () => {
        const day = calcDayPollen(emptySeries, now);

        expect(day.level).toBeNull();
        expect(day.main).toBeNull();
    });

    it("uses injected thresholds", () => {
        const thresholds = Object.fromEntries(
            POLLEN_TYPES.map(t => [t, { moderate: 1, strong: 2 }]),
        ) as Record<PollenType, { moderate: number; strong: number }>;

        const day = calcDayPollen(makeSeries({ olive: hourly(72, () => 3) }), now, thresholds);

        expect(day.level).toBe("strong");
    });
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

describe("hasPollenData / activePollenTypes", () => {
    it("tells a place without a forecast from a season without pollen", () => {
        expect(hasPollenData(emptySeries)).toBe(false);
        expect(hasPollenData(makeSeries())).toBe(true);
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
