import dayjs from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { calcPressureOutlook } from "../utils/pressure.utils";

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
