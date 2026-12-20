import dayjs from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { FactorLevel } from "@domain/factors/level";
import { DayPressure, PressureChange } from "@domain/factors/pressure";
import { calcPressureOutlook, getMainChange } from "../utils/pressure.utils";
import { convertPressure, formatPressure, formatPressureDelta, getPressureUnit } from "../utils/pressureUnits";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives hPa */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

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
