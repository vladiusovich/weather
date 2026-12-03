import dayjs from "dayjs";
import {
    calcDayPressure, calcPressureOutlook, DayPressure, findCurrentPressure, findMaxChange, getMainChange,
    getPressureLevel, PressureChange, PressureLevel, PressurePoint, toPressurePoints,
} from "../utils/pressure.utils";
import { convertPressure, formatPressure, formatPressureDelta, getPressureUnit } from "../utils/pressureUnits";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives hPa */
const hourly = (hours: number, values: (i: number) => number): PressurePoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, pressure: values(i) }));
};

const thresholds = { moderate: 5, strong: 8 };

describe("toPressurePoints", () => {
    it("reads Open-Meteo GMT times as UTC and skips hours without a value", () => {
        expect(toPressurePoints(
            ["2026-12-02T21:00", "2026-12-02T20:00", "2026-12-02T22:00"],
            [1010, 1012.5, null],
        )).toEqual([
            { time: Date.parse("2026-12-02T20:00:00Z"), pressure: 1012.5 },
            { time: Date.parse("2026-12-02T21:00:00Z"), pressure: 1010 },
        ]);
    });
});

describe("getPressureLevel", () => {
    it("treats a rise and a drop alike", () => {
        expect(getPressureLevel(4.9, thresholds)).toBe("calm");
        expect(getPressureLevel(-5, thresholds)).toBe("moderate");
        expect(getPressureLevel(7.9, thresholds)).toBe("moderate");
        expect(getPressureLevel(-8, thresholds)).toBe("strong");
    });
});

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

describe("calcPressureOutlook", () => {
    it("splits today and tomorrow by local midnight", () => {
        // calm today, a sharp 7 hPa drop over 3 hours tomorrow at 15:00–18:00
        const points = hourly(72, (i) => {
            const tomorrowHour = i - 48;
            if (tomorrowHour < 15) return 1015;
            return 1015 - Math.min(tomorrowHour - 15, 3) * (7 / 3);
        });

        const { today, tomorrow } = calcPressureOutlook(points, now);

        expect(today.level).toBe("calm");
        expect(tomorrow.day).toBe(now.add(1, "day").format("YYYY-MM-DD"));
        expect(tomorrow.change3h?.delta).toBeCloseTo(-7);
        expect(tomorrow.level).toBe("strong");
    });
});

describe("getMainChange", () => {
    const change = (delta: number, level: PressureLevel) => ({ delta, from: 0, to: 1, level });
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

describe("findCurrentPressure", () => {
    it("returns the hour that has started last", () => {
        const points = hourly(48, i => 1000 + i);

        expect(findCurrentPressure(points, now.valueOf())?.time).toBe(todayStart + 10 * HOUR);
        expect(findCurrentPressure(points, todayStart - 48 * HOUR)).toBeUndefined();
    });
});

describe("pressure units", () => {
    it("shows mm Hg for Russian and hPa otherwise", () => {
        expect(getPressureUnit("ru")).toBe("mmHg");
        expect(getPressureUnit("ru-RU")).toBe("mmHg");
        expect(getPressureUnit("en")).toBe("hPa");
    });

    it("converts and formats levels and changes", () => {
        expect(convertPressure(1013.25, "mmHg")).toBeCloseTo(760, 0);
        expect(formatPressure(1013.25, "mmHg")).toBe("760");
        expect(formatPressure(1013.25, "hPa")).toBe("1013");
        expect(formatPressureDelta(-8, "mmHg")).toBe("−6.0");
        expect(formatPressureDelta(3, "hPa")).toBe("+3.0");
        expect(formatPressureDelta(0.01, "hPa")).toBe("0");
    });
});
