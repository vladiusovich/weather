import dayjs from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { KpForecastPoint } from "@domain/factors/kpForecast";
import { PollenSeries } from "@domain/factors/pollen";
import { POLLEN_TYPES } from "@domain/factors/pollenType";
import { calcDayLoad, calcWeatherLoad, orderFactors, WeatherLoadSources } from "../utils/weatherLoad.utils";

const HOUR = 3_600_000;

// local calendar of the machine running the tests: days are split by local midnight
const now = dayjs("2026-05-04T10:30:00");
const tomorrow = now.add(1, "day");
const start = now.startOf("day").valueOf() - 24 * HOUR;

/** Hourly points from yesterday 00:00 (local), `values(hourIndex)` gives the value */
const hourly = (hours: number, values: (i: number) => number): HourlyPoint[] =>
    Array.from({ length: hours }, (_, i) => ({ time: start + i * HOUR, value: values(i) }));

const pollen = (make: (type: string) => HourlyPoint[]) =>
    Object.fromEntries(POLLEN_TYPES.map(type => [type, make(type)])) as PollenSeries;

const kp: KpForecastPoint[] = Array.from({ length: 24 }, (_, i) => ({
    time: new Date(start + i * 3 * HOUR).toISOString(), kp: 2, status: "predicted", stormLevel: 0,
}));

/** Yesterday, today and tomorrow, calm unless overridden */
const makeSources = (overrides: Partial<WeatherLoadSources> = {}): WeatherLoadSources => ({
    pressure: hourly(72, () => 1013),
    temperature: hourly(72, () => 10),
    dewPoint: hourly(72, () => 5),
    kp,
    air: { aqi: hourly(72, () => 20), pollen: pollen(() => hourly(72, () => 0)) },
    ...overrides,
});

const rateDayFactors = (sources: WeatherLoadSources, day: dayjs.Dayjs) => calcDayLoad(sources, day).levels;

describe("calcDayLoad", () => {
    it("is calm in calm weather; no pollen in the air is calm too", () => {
        expect(rateDayFactors(makeSources(), now)).toEqual({
            pressure: "calm", temperature: "calm", humidity: "calm", geoMagnetic: "calm", airQuality: "calm", pollen: "calm",
        });
    });

    it("rates every factor by its own data and day", () => {
        const sources = makeSources({
            pressure: hourly(72, i => (i < 48 ? 1013 : 1003)),
            temperature: hourly(72, i => (i < 48 ? 10 : 17)),
            dewPoint: hourly(72, i => (i < 48 ? 5 : 21)),
            kp: kp.map((p, i) => (i === 20 ? { ...p, kp: 5, stormLevel: 1 } : p)),
            air: {
                aqi: hourly(72, i => (i < 48 ? 20 : 45)),
                pollen: pollen(type => hourly(72, i => (type === "birch" && i >= 48 ? 100 : 0))),
            },
        });

        expect(Object.values(rateDayFactors(sources, now))).toEqual(Array(6).fill("calm"));
        expect(rateDayFactors(sources, tomorrow)).toEqual({
            pressure: "strong", temperature: "moderate", humidity: "strong",
            geoMagnetic: "moderate", airQuality: "moderate", pollen: "strong",
        });
    });

    it("has no data for air quality and pollen when their request failed", () => {
        const levels = rateDayFactors(makeSources({ air: null }), now);

        expect(levels.airQuality).toBeNull();
        expect(levels.pollen).toBeNull();
        expect(levels.pressure).toBe("calm");
    });

    it("leaves pollen out where there is no pollen forecast", () => {
        const levels = rateDayFactors(makeSources({ air: { aqi: hourly(72, () => 20), pollen: pollen(() => []) } }), now);

        expect(levels).not.toHaveProperty("pollen");
        expect(levels.airQuality).toBe("calm");
    });

    it("doesn't call pollen calm on a day the forecast doesn't reach", () => {
        const sources = makeSources({ air: { aqi: hourly(72, () => 20), pollen: pollen(() => hourly(50, () => 0)) } });

        expect(rateDayFactors(sources, now).pollen).toBe("calm");
        expect(rateDayFactors(sources, tomorrow).pollen).toBeNull();
    });

    it("has no geomagnetic level without Kp", () => {
        expect(rateDayFactors(makeSources({ kp: [] }), now).geoMagnetic).toBeNull();
    });
});

describe("calcWeatherLoad", () => {
    it("rates today and the two days after it", () => {
        const days = calcWeatherLoad(makeSources({
            pressure: hourly(96, i => (i < 72 ? 1013 : 1003)),
            temperature: hourly(96, () => 10),
            dewPoint: hourly(96, () => 5),
        }), now);

        expect(days.map(d => d.day)).toEqual(["2026-05-04", "2026-05-05", "2026-05-06"]);
        expect(days.map(d => d.index.level)).toEqual(["calm", "calm", "strong"]);
        expect(days[2].index.reasons).toEqual(["pressure"]);
        expect(days[2].factors.pressure.change24h?.delta).toBe(-10);
        // the test series of the other sources end a day earlier
        expect(days[2].index.missing).toEqual(["geoMagnetic", "airQuality", "pollen"]);
    });
});

describe("orderFactors", () => {
    it("puts the worst first, keeps the usual order inside a level and puts factors without data last", () => {
        expect(orderFactors({
            pressure: "calm", temperature: null, humidity: "strong", geoMagnetic: "moderate", airQuality: "strong", pollen: "calm",
        })).toEqual(["humidity", "airQuality", "geoMagnetic", "pressure", "pollen", "temperature"]);
    });

    it("leaves out a factor that doesn't apply", () => {
        expect(orderFactors({ pressure: "calm", temperature: "calm" })).toEqual(["pressure", "temperature"]);
    });
});
