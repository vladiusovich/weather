import dayjs from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import {
    calcCurrentHumidity, calcDayHumidity, calcHumidityOutlook, DEFAULT_HUMIDITY_THRESHOLDS, formatHumidity,
    INDOOR_TEMPERATURE, relativeHumidityAt, saturationVapourPressure,
} from "../utils/humidity.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] => {
    const start = todayStart - 24 * HOUR;
    return Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));
};

describe("vapour pressure", () => {
    it("matches the reference values of the Magnus formula", () => {
        expect(saturationVapourPressure(0)).toBeCloseTo(6.112, 3);
        expect(saturationVapourPressure(20)).toBeCloseTo(23.3, 1);
    });

    it("gives the relative humidity of the same air at another temperature", () => {
        // dew point = temperature: saturated
        expect(relativeHumidityAt(10, 10)).toBeCloseTo(100);
        // frosty air (dew point −5 °C) heated to 22 °C is dry
        expect(relativeHumidityAt(-5, 22)).toBeCloseTo(16, 0);
        // cooled below its dew point it can't hold more than 100%
        expect(relativeHumidityAt(15, 10)).toBe(100);
    });
});

describe("calcDayHumidity", () => {
    it("rates the day by its highest dew point and counts the humid hours", () => {
        // today: dew point 14 °C, 17 °C from 12:00 to 17:00 (6 hours)
        const dewPoint = hourly(48, i => (i >= 36 && i < 42 ? 17 : 14));
        const humidity = hourly(48, i => (i < 24 ? 50 : 60 + (i % 24)));

        const day = calcDayHumidity(humidity, dewPoint, now);

        expect(day.day).toBe(now.format("YYYY-MM-DD"));
        expect(day.level).toBe("moderate");
        expect(day.dewPoint).toEqual({ mean: 14.75, min: 14, max: 17 });
        expect(day.humidHours).toBe(6);
        expect(day.humidity).toEqual({ mean: 71.5, min: 60, max: 83 });
    });

    it("is muggy from the strong threshold", () => {
        const dewPoint = hourly(48, i => (i === 40 ? 21 : 19));

        const day = calcDayHumidity(hourly(48, () => 70), dewPoint, now);

        expect(day.level).toBe("strong");
        expect(day.humidHours).toBe(24);
    });

    it("is calm in frost, whatever the relative humidity", () => {
        const day = calcDayHumidity(hourly(48, () => 100), hourly(48, () => -3), now);

        expect(day.level).toBe("calm");
        expect(day.humidHours).toBe(0);
    });

    it("has no level without most hours of dew point", () => {
        const dewPoint = hourly(24 + 10, () => 22);

        const day = calcDayHumidity(hourly(48, () => 70), dewPoint, now);

        expect(day.dewPoint).toBeNull();
        expect(day.level).toBeNull();
        expect(day.humidHours).toBeNull();
        expect(day.humidity?.mean).toBe(70);
    });

    it("uses the given thresholds", () => {
        const day = calcDayHumidity(hourly(48, () => 70), hourly(48, () => 12), now, {
            dewPoint: { moderate: 10, strong: 12 },
        });

        expect(day.level).toBe("strong");
    });
});

describe("calcHumidityOutlook", () => {
    it("splits today and tomorrow by local midnight", () => {
        // yesterday and today 10 °C, tomorrow 22 °C
        const dewPoint = hourly(72, i => (i < 48 ? 10 : 22));

        const { today, tomorrow } = calcHumidityOutlook(hourly(72, () => 80), dewPoint, now);

        expect(today.level).toBe("calm");
        expect(tomorrow.day).toBe(now.add(1, "day").format("YYYY-MM-DD"));
        expect(tomorrow.level).toBe("strong");
    });
});

describe("calcCurrentHumidity", () => {
    const at10 = todayStart + 10 * HOUR;

    it("takes the current hour of every series", () => {
        const current = calcCurrentHumidity({
            humidity: hourly(48, i => i),
            dewPoint: hourly(48, () => 18),
            temperature: hourly(48, () => 25),
        }, now.valueOf());

        expect(current).toEqual({ time: at10, humidity: 34, dewPoint: 18, level: "moderate", indoorHumidity: null });
    });

    it("estimates indoor humidity only when it is colder outside", () => {
        const current = calcCurrentHumidity({
            humidity: hourly(48, () => 90),
            dewPoint: hourly(48, () => -5),
            temperature: hourly(48, () => -3.5),
        }, now.valueOf());

        expect(current?.level).toBe("calm");
        expect(current?.indoorHumidity).toBeCloseTo(relativeHumidityAt(-5, INDOOR_TEMPERATURE));
    });

    it("works without dew point and is undefined without humidity", () => {
        const series = { humidity: hourly(48, () => 70), dewPoint: [], temperature: hourly(48, () => 0) };

        expect(calcCurrentHumidity(series, now.valueOf())).toMatchObject({ dewPoint: null, level: null, indoorHumidity: null });
        expect(calcCurrentHumidity({ ...series, humidity: [] }, now.valueOf())).toBeUndefined();
    });
});

describe("humidity formatting and defaults", () => {
    it("formats whole percent", () => {
        expect(formatHumidity(87.6)).toBe("88%");
    });

    it("keeps the documented thresholds", () => {
        expect(DEFAULT_HUMIDITY_THRESHOLDS.dewPoint).toEqual({ moderate: 16, strong: 21 });
    });
});
