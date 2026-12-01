import WeatherDataStore from "../WeatherDataStore";
import WeatherSettingsStore from "../WeatherSettingsStore";
import { MeteoData } from "@services/weather/types/models/MeteoData";

/** Open-Meteo hourly times for timezone=GMT: "YYYY-MM-DDTHH:mm", no offset */
const hoursFrom = (startIso: string, count: number) => {
    const start = Date.parse(`${startIso}:00Z`);
    return Array.from({ length: count }, (_, i) =>
        new Date(start + i * 3_600_000).toISOString().slice(0, 16));
};

/** Each hourly series is the hour index plus an offset, so a value tells which hour it came from */
const makeHourly = (time: string[]) => {
    const series = (offset: number) => time.map((_, i) => i + offset);
    return {
        time,
        temperature2m: series(0),
        relativeHumidity2m: series(100),
        weatherCode: series(200),
        apparentTemperature: series(300),
        precipitationProbability: series(400),
        pressureMsl: series(500),
        surfacePressure: series(600),
        temperature2mMax: [],
        temperature2mMin: [],
    };
};

const makeStore = (data: Partial<MeteoData> | null) => {
    const openMeteoService = {
        fetch: jest.fn(async () => (data ? { latitude: 52.5, longitude: 13.4, ...data } : null)),
    };
    const store = new WeatherDataStore({
        weatherSettings: new WeatherSettingsStore(),
        openMeteoService: openMeteoService as any,
    });
    return { store, openMeteoService };
};

describe("WeatherDataStore", () => {
    beforeEach(() => {
        jest.useFakeTimers({ now: new Date("2026-12-01T10:25:00Z") });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe("fetch", () => {
        it("asks for the weather at the given location in GMT", async () => {
            const { store, openMeteoService } = makeStore({});

            await store.fetch({ latitude: 52.5, longitude: 13.4 });

            expect(openMeteoService.fetch).toHaveBeenCalledWith({
                latitude: 52.5,
                longitude: 13.4,
                timezone: "GMT",
            });
            expect(store.data?.latitude).toBe(52.5);
        });

        it("stays empty when the service returns nothing", async () => {
            const { store } = makeStore(null);

            await store.fetch({ latitude: 0, longitude: 0 });

            expect(store.data).toBeNull();
            expect(store.current).toBeUndefined();
            expect(store.daily).toEqual([]);
            expect(store.hourly).toEqual([]);
        });
    });

    describe("hourly", () => {
        it("starts at the current hour and shows the next 24 hours", async () => {
            const time = hoursFrom("2026-12-01T00:00", 48);
            const { store } = makeStore({ hourly: makeHourly(time) });
            await store.fetch({ latitude: 0, longitude: 0 });

            const hourly = store.hourly;

            expect(hourly).toHaveLength(24);
            expect(hourly[0].time).toBe("2026-12-01T10:00");
            expect(hourly[23].time).toBe("2026-12-02T09:00");
        });

        it("takes every value from the same hour", async () => {
            const time = hoursFrom("2026-12-01T00:00", 48);
            const { store } = makeStore({ hourly: makeHourly(time) });
            await store.fetch({ latitude: 0, longitude: 0 });

            // 10:00 is index 10 in the series
            expect(store.hourly[0]).toEqual({
                time: "2026-12-01T10:00",
                temperature2m: 10,
                relativeHumidity2m: 110,
                weatherCode: 210,
                apparentTemperature: 310,
                precipitationProbability: 410,
                pressureMsl: 510,
                surfacePressure: 610,
            });
        });

        it("shows fewer hours when the forecast ends sooner", async () => {
            const time = hoursFrom("2026-12-01T00:00", 15);
            const { store } = makeStore({ hourly: makeHourly(time) });
            await store.fetch({ latitude: 0, longitude: 0 });

            expect(store.hourly.map((h) => h.time)).toEqual(time.slice(10));
        });

        it("moves on when the clock passes into the next hour", async () => {
            const time = hoursFrom("2026-12-01T00:00", 48);
            const { store } = makeStore({ hourly: makeHourly(time) });
            await store.fetch({ latitude: 0, longitude: 0 });

            jest.setSystemTime(new Date("2026-12-01T11:00:00Z"));

            expect(store.hourly[0].time).toBe("2026-12-01T11:00");
        });

        it("falls back to the start of the data when the current hour is not in it", async () => {
            // a stale forecast from yesterday
            const time = hoursFrom("2026-11-29T00:00", 30);
            const { store } = makeStore({ hourly: makeHourly(time) });
            await store.fetch({ latitude: 0, longitude: 0 });

            expect(store.hourly[0].time).toBe("2026-11-29T00:00");
            expect(store.hourly).toHaveLength(24);
        });
    });

    describe("daily", () => {
        it("joins the daily series into one item per day", async () => {
            const { store } = makeStore({
                daily: {
                    time: ["2026-12-01", "2026-12-02"],
                    temperature2mMax: [5, 7],
                    temperature2mMin: [-1, 2],
                    weatherCode: [3, 61],
                    precipitationProbabilityMean: [10, 80],
                    sunrise: ["2026-12-01T07:10", "2026-12-02T07:12"],
                    sunset: ["2026-12-01T15:55", "2026-12-02T15:54"],
                    daylightDuration: [31_500, 31_320],
                },
            });
            await store.fetch({ latitude: 0, longitude: 0 });

            expect(store.daily).toEqual([
                {
                    time: "2026-12-01",
                    temperature2mMax: 5,
                    temperature2mMin: -1,
                    weatherCode: 3,
                    precipitationProbabilityMean: 10,
                    sunrise: "2026-12-01T07:10",
                    sunset: "2026-12-01T15:55",
                    daylightDuration: "08:45",
                },
                {
                    time: "2026-12-02",
                    temperature2mMax: 7,
                    temperature2mMin: 2,
                    weatherCode: 61,
                    precipitationProbabilityMean: 80,
                    sunrise: "2026-12-02T07:12",
                    sunset: "2026-12-02T15:54",
                    daylightDuration: "08:42",
                },
            ]);
        });

        it("shows 00:00 daylight when the duration is missing", async () => {
            const { store } = makeStore({
                daily: {
                    time: ["2026-12-01"],
                    temperature2mMax: [5],
                    temperature2mMin: [-1],
                    weatherCode: [3],
                    precipitationProbabilityMean: [10],
                    sunrise: [],
                    sunset: [],
                    daylightDuration: [],
                },
            });
            await store.fetch({ latitude: 0, longitude: 0 });

            expect(store.daily[0].daylightDuration).toBe("00:00");
        });
    });

    it("exposes the current weather as is", async () => {
        const current = { temperature2m: 4.2, weatherCode: 3 };
        const { store } = makeStore({ current });
        await store.fetch({ latitude: 0, longitude: 0 });

        expect(store.current).toEqual(current);
    });
});
