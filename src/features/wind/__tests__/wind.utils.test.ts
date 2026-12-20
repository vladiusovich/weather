import dayjs from "dayjs";
import { turnTo } from "../utils/compass.utils";
import {
    calcDayWind, calcPrevailingDirection, selectUpcomingHours, toBeaufort, toWindHours, WindHour,
} from "../utils/wind.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

const hour = (i: number, values: Partial<WindHour> = {}): WindHour =>
    ({ time: todayStart + i * HOUR, speed: 5, gust: 9, direction: 270, ...values });

describe("toBeaufort", () => {
    it("follows the scale's limits in m/s", () => {
        expect(toBeaufort(0)).toBe(0);
        expect(toBeaufort(0.3)).toBe(1);
        expect(toBeaufort(5.4)).toBe(3);
        expect(toBeaufort(5.5)).toBe(4);
        expect(toBeaufort(32.6)).toBe(11);
        expect(toBeaufort(40)).toBe(12);
    });
});

describe("toWindHours", () => {
    it("joins the series by hour and skips hours without a speed", () => {
        const hours = toWindHours(["2026-12-04T10:00", "2026-12-04T11:00", "2026-12-04T12:00"], {
            speed: [5, null, 0.1],
            gust: [9, 10, null],
            direction: [315, 300, 90],
        });

        expect(hours).toEqual([
            { time: Date.parse("2026-12-04T10:00Z"), speed: 5, gust: 9, direction: 315 },
            // calm: the direction means nothing
            { time: Date.parse("2026-12-04T12:00Z"), speed: 0.1, gust: null, direction: null },
        ]);
    });

    it("is empty without data", () => {
        expect(toWindHours([], { speed: [], gust: [], direction: [] })).toEqual([]);
    });
});

describe("calcPrevailingDirection", () => {
    it("averages across north", () => {
        const direction = calcPrevailingDirection([hour(0, { direction: 340 }), hour(1, { direction: 40 })]);
        expect(direction).toBeCloseTo(10);
    });

    it("gives more weight to a stronger wind", () => {
        const direction = calcPrevailingDirection([
            hour(0, { direction: 0, speed: 1 }), hour(1, { direction: 90, speed: 10 }),
        ]);
        expect(direction).toBeGreaterThan(80);
    });

    it("is null when opposite winds cancel out or there is no direction", () => {
        expect(calcPrevailingDirection([hour(0, { direction: 0 }), hour(1, { direction: 180 })])).toBeNull();
        expect(calcPrevailingDirection([hour(0, { direction: null })])).toBeNull();
    });
});

describe("calcDayWind", () => {
    it("gives the speed range and the strongest gust with its hour", () => {
        const hours = Array.from({ length: 48 }, (_, i) => hour(i, { speed: i === 3 ? 2 : 6, gust: 8 }));
        hours[15].gust = 12;
        // a stronger gust tomorrow must not count for today
        hours[30].gust = 20;

        const day = calcDayWind(hours, now);

        expect(day?.speed).toMatchObject({ min: 2, max: 6 });
        expect(day?.gust).toEqual({ value: 12, time: todayStart + 15 * HOUR });
        expect(day?.direction).toBeCloseTo(270);
    });

    it("has no gust when the gusts are missing", () => {
        const hours = Array.from({ length: 24 }, (_, i) => hour(i, { gust: null }));
        expect(calcDayWind(hours, now)?.gust).toBeNull();
    });

    it("is null when most of the day is missing", () => {
        expect(calcDayWind([hour(10), hour(11)], now)).toBeNull();
    });
});

describe("selectUpcomingHours", () => {
    it("runs from the current hour to the end of tomorrow", () => {
        const hours = Array.from({ length: 72 }, (_, i) => hour(i));

        const upcoming = selectUpcomingHours(hours, now);

        expect(upcoming[0].time).toBe(todayStart + 10 * HOUR);
        expect(upcoming[upcoming.length - 1].time).toBe(todayStart + 47 * HOUR);
    });
});

describe("turnTo", () => {
    it("takes the shorter way across north", () => {
        expect(turnTo(350, 10)).toBe(370);
        expect(turnTo(10, 350)).toBe(-10);
        expect(turnTo(370, 20)).toBe(380);
    });

    it("stays when the angle is the same", () => {
        expect(turnTo(370, 10)).toBe(370);
    });
});
