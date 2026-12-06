import dayjs from "dayjs";
import { HourlyPoint } from "@utils/hourlySeries.helper";
import { AIR_POLLUTANTS, AirPollutant } from "@services/airQuality/types/AirQualityData";
import {
    AirQualitySeries, calcAirQualityOutlook, calcCurrentAirQuality, calcDayAirQuality, dominantPollutant,
    findCleanestWindow, formatConcentration, getEaqiCategory, maxEightHourMean,
} from "../utils/airQuality.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();
const start = todayStart - 24 * HOUR;

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] =>
    Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));

const byPollutant = (make: (p: AirPollutant) => HourlyPoint[]) =>
    Object.fromEntries(AIR_POLLUTANTS.map(p => [p, make(p)])) as Record<AirPollutant, HourlyPoint[]>;

/** Yesterday, today and tomorrow; every pollutant constant unless overridden */
const makeSeries = (
    aqi: (i: number) => number,
    overrides: Partial<{ pollutantAqi: Record<AirPollutant, HourlyPoint[]>; concentration: Record<AirPollutant, HourlyPoint[]> }> = {},
): AirQualitySeries => ({
    aqi: hourly(72, aqi),
    pollutantAqi: overrides.pollutantAqi ?? byPollutant(() => hourly(72, () => 10)),
    concentration: overrides.concentration ?? byPollutant(() => hourly(72, () => 5)),
});

describe("getEaqiCategory", () => {
    it("follows the EAQI bands", () => {
        expect(getEaqiCategory(0)).toBe("good");
        expect(getEaqiCategory(19.9)).toBe("good");
        expect(getEaqiCategory(20)).toBe("fair");
        expect(getEaqiCategory(45)).toBe("moderate");
        expect(getEaqiCategory(60)).toBe("poor");
        expect(getEaqiCategory(85)).toBe("veryPoor");
        expect(getEaqiCategory(100)).toBe("extremelyPoor");
        expect(getEaqiCategory(250)).toBe("extremelyPoor");
    });
});

describe("dominantPollutant", () => {
    it("is the pollutant with the highest sub-index in the hour", () => {
        const pollutantAqi = byPollutant(p => hourly(3, i => (p === "ozone" && i === 1 ? 50 : 20)));

        expect(dominantPollutant(pollutantAqi, start + HOUR)).toBe("ozone");
        // a tie keeps the first one
        expect(dominantPollutant(pollutantAqi, start)).toBe("pm25");
        expect(dominantPollutant(pollutantAqi, start + 10 * HOUR)).toBeNull();
    });
});

describe("maxEightHourMean", () => {
    it("takes the highest mean of the 8-hour windows ending in the day", () => {
        // ozone 60, but 140 from 13:00 to 20:00 today
        const ozone = hourly(48, i => (i >= 37 && i < 45 ? 140 : 60));

        expect(maxEightHourMean(ozone, todayStart, todayStart + 24 * HOUR)).toBe(140);
    });

    it("needs the hours before the day for the first windows", () => {
        // today only: the windows ending before 07:00 are incomplete, 17 complete ones are left
        const ozone = hourly(48, () => 80).filter(p => p.time >= todayStart);

        expect(maxEightHourMean(ozone, todayStart, todayStart + 24 * HOUR)).toBeNull();
    });
});

describe("findCleanestWindow", () => {
    it("finds the daytime hours with the lowest highest index", () => {
        // today: index 50, but 20–25 from 15:00 to 17:59; 5 at night does not count
        const aqi = hourly(72, (i) => {
            const hour = i - 24;
            if (hour >= 15 && hour < 18) return 20 + (hour - 15) * 2.5;
            if (hour >= 0 && hour < 5) return 5;
            return 50;
        });

        expect(findCleanestWindow(aqi, now)).toEqual({
            start: todayStart + 15 * HOUR,
            end: todayStart + 18 * HOUR,
            aqi: 25,
        });
    });

    it("skips the hours before `notBefore`", () => {
        const aqi = hourly(72, i => (i - 24 === 8 ? 10 : 30 + (i % 3)));

        const window = findCleanestWindow(aqi, now, todayStart + 11 * HOUR);

        expect(window?.start).toBeGreaterThanOrEqual(todayStart + 11 * HOUR);
        expect(window?.aqi).toBe(32);
    });

    it("is null when no daytime window is left", () => {
        expect(findCleanestWindow(hourly(72, () => 30), now, todayStart + 20 * HOUR)).toBeNull();
    });
});

describe("calcDayAirQuality", () => {
    it("rates the day by its worst hour and names its main pollutant", () => {
        // today: index 30, 65 at 18:00 (PM2.5), 45 from 19:00 to 20:59
        const series = makeSeries(
            (i) => {
                const hour = i - 24;
                if (hour === 18) return 65;
                if (hour === 19 || hour === 20) return 45;
                return 30;
            },
            {
                pollutantAqi: byPollutant(p => hourly(72, i => (p === "pm25" && i === 42 ? 65 : 20))),
            },
        );

        const day = calcDayAirQuality(series, now);

        expect(day.day).toBe(now.format("YYYY-MM-DD"));
        expect(day.aqi?.max).toBe(65);
        expect(day.category).toBe("poor");
        expect(day.level).toBe("strong");
        expect(day.worstHour).toBe(todayStart + 18 * HOUR);
        expect(day.dominant).toBe("pm25");
        expect(day.elevatedHours).toBe(3);
        expect(day.cleanest).toEqual({ start: todayStart + 7 * HOUR, end: todayStart + 10 * HOUR, aqi: 30 });
    });

    it("compares the pollutants with the WHO guidelines", () => {
        const concentration = byPollutant((p) => {
            if (p === "pm25") return hourly(72, () => 21);
            if (p === "ozone") return hourly(72, () => 60);
            if (p === "sulphurDioxide") return [];
            return hourly(72, () => 10);
        });

        const day = calcDayAirQuality(makeSeries(() => 30, { concentration }), now);

        expect(day.pollutants).toEqual([
            { pollutant: "pm25", value: 21, guideline: 15, averaging: "24h", exceeds: true },
            { pollutant: "pm10", value: 10, guideline: 45, averaging: "24h", exceeds: false },
            { pollutant: "nitrogenDioxide", value: 10, guideline: 25, averaging: "24h", exceeds: false },
            { pollutant: "ozone", value: 60, guideline: 100, averaging: "8h", exceeds: false },
        ]);
    });

    it("is calm in the good and fair bands", () => {
        const day = calcDayAirQuality(makeSeries(() => 39), now);

        expect(day.category).toBe("fair");
        expect(day.level).toBe("calm");
        expect(day.elevatedHours).toBe(0);
    });

    it("has no rating without data for most of the day", () => {
        const series = makeSeries(() => 30);
        series.aqi = series.aqi.filter(p => p.time < todayStart + 10 * HOUR);

        const day = calcDayAirQuality(series, now);

        expect(day.aqi).toBeNull();
        expect(day.level).toBeNull();
        expect(day.category).toBeNull();
        expect(day.worstHour).toBeNull();
        expect(day.dominant).toBeNull();
        expect(day.elevatedHours).toBeNull();
        expect(day.cleanest).toBeNull();
    });

    it("uses injected thresholds", () => {
        const day = calcDayAirQuality(makeSeries(() => 30), now, undefined, { aqi: { moderate: 25, strong: 50 } });

        expect(day.level).toBe("moderate");
        expect(day.elevatedHours).toBe(24);
    });
});

describe("calcAirQualityOutlook", () => {
    it("looks for today's cleanest hours from the current hour on", () => {
        // the cleanest daytime hours are 07:00–10:00 today and tomorrow, but it is already 10:30
        const series = makeSeries(i => (((i % 24) >= 7 && (i % 24) < 10) ? 10 : 50));

        const { today, tomorrow } = calcAirQualityOutlook(series, now);

        expect(today.cleanest?.start).toBeGreaterThanOrEqual(todayStart + 10 * HOUR);
        expect(today.cleanest?.aqi).toBe(50);
        expect(tomorrow.day).toBe(now.add(1, "day").format("YYYY-MM-DD"));
        expect(tomorrow.cleanest).toEqual({ start: todayStart + 31 * HOUR, end: todayStart + 34 * HOUR, aqi: 10 });
    });
});

describe("calcCurrentAirQuality", () => {
    it("takes the current hour", () => {
        const series = makeSeries(i => i);

        const current = calcCurrentAirQuality(series, now.valueOf());

        expect(current?.time).toBe(todayStart + 10 * HOUR);
        expect(current?.aqi).toBe(34);
        expect(current?.category).toBe("fair");
        expect(current?.level).toBe("calm");
        expect(current?.concentration.pm25).toBe(5);
    });

    it("is undefined without an index", () => {
        expect(calcCurrentAirQuality(makeSeries(() => 1, {}), start - HOUR)).toBeUndefined();
    });
});

describe("formatConcentration", () => {
    it("keeps one decimal only for small values", () => {
        expect(formatConcentration(4.26)).toBe("4.3");
        expect(formatConcentration(0)).toBe("0");
        expect(formatConcentration(37.6)).toBe("38");
    });
});
