import { HourlyMeteoData } from "@services/weather/types/models/HourlyMeteoData";
import { getHourStart, getUpcomingHours } from "../utils/upcomingHours.utils";

const at = (iso: string) => Date.parse(iso);

/** Each series is the hour index plus an offset, so a value tells which hour it came from */
const makeHourly = (startIso: string, count: number): HourlyMeteoData => {
    const start = at(`${startIso}:00Z`);
    const series = (offset: number) => Array.from({ length: count }, (_, i) => i + offset);
    return {
        time: series(0).map(i => new Date(start + i * 3_600_000).toISOString().slice(0, 16)),
        temperature2m: series(0),
        relativeHumidity2m: series(100),
        weatherCode: series(200),
        apparentTemperature: series(300),
        precipitationProbability: series(400),
        pressureMsl: series(500),
        surfacePressure: series(600),
        dewPoint2m: series(700),
        windSpeed10m: series(800),
        windDirection10m: series(900),
        windGusts10m: series(1000),
        temperature2mMax: [],
        temperature2mMin: [],
    };
};

describe("getHourStart", () => {
    it("is the same for the whole hour", () => {
        const start = at("2026-12-01T10:00:00Z");

        expect(getHourStart(start)).toBe(start);
        expect(getHourStart(at("2026-12-01T10:59:59.999Z"))).toBe(start);
    });
});

describe("getUpcomingHours", () => {
    const hourly = makeHourly("2026-12-01T00:00", 48);

    it("starts at the current hour and shows 24 hours", () => {
        const hours = getUpcomingHours(hourly, at("2026-12-01T10:25:00Z"));

        expect(hours).toHaveLength(24);
        expect(hours[0].time).toBe("2026-12-01T10:00");
        expect(hours[23].time).toBe("2026-12-02T09:00");
        expect(hours.map(h => h.isCurrent)).toEqual([true, ...Array(23).fill(false)]);
    });

    it("takes every value from the same hour", () => {
        // 10:00 is index 10 in the series
        expect(getUpcomingHours(hourly, at("2026-12-01T10:25:00Z"))[0]).toEqual({
            time: "2026-12-01T10:00",
            isCurrent: true,
            weatherCode: 210,
            temperature: 10,
            apparentTemperature: 310,
            precipitationProbability: 410,
            windSpeed: 810,
            windDirection: 910,
        });
    });

    it("moves on when the clock passes into the next hour", () => {
        expect(getUpcomingHours(hourly, at("2026-12-01T10:59:59Z"))[0].time).toBe("2026-12-01T10:00");
        expect(getUpcomingHours(hourly, at("2026-12-01T11:00:00Z"))[0].time).toBe("2026-12-01T11:00");
    });

    it("shows fewer hours when the forecast ends sooner", () => {
        const hours = getUpcomingHours(makeHourly("2026-12-01T00:00", 15), at("2026-12-01T10:25:00Z"));

        expect(hours.map(h => h.time)).toEqual([
            "2026-12-01T10:00", "2026-12-01T11:00", "2026-12-01T12:00", "2026-12-01T13:00", "2026-12-01T14:00",
        ]);
    });

    it("shows no past hours when the whole forecast is old", () => {
        expect(getUpcomingHours(makeHourly("2026-11-29T00:00", 30), at("2026-12-01T10:25:00Z"))).toEqual([]);
    });

    it("gives nothing without a forecast", () => {
        expect(getUpcomingHours(undefined, at("2026-12-01T10:25:00Z"))).toEqual([]);
    });
});
