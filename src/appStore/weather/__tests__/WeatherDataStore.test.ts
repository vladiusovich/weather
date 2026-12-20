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
        dewPoint2m: series(700),
        windSpeed10m: series(800),
        windDirection10m: series(900),
        windGusts10m: series(1000),
        temperature2mMax: [],
        temperature2mMin: [],
    };
};

const location = { latitude: 52.5, longitude: 13.4 };

type Deferred = { resolve: (data: Partial<MeteoData>) => void; reject: (error: Error) => void };

const makeStore = (data: Partial<MeteoData> | null) => {
    const openMeteoService = {
        fetch: jest.fn(async (): Promise<Partial<MeteoData> | null> => (data ? { latitude: 52.5, longitude: 13.4, ...data } : null)),
    };
    const weatherDataStore = new WeatherDataStore({
        weatherSettings: new WeatherSettingsStore(),
        openMeteoService: openMeteoService as any,
    });
    return { weatherDataStore, openMeteoService };
};

describe("WeatherDataStore", () => {
    beforeEach(() => {
        jest.useFakeTimers({ now: new Date("2026-12-01T10:25:00Z") });
        jest.spyOn(console, "warn").mockImplementation(() => { });
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    describe("fetch", () => {
        it("asks for the weather at the given location in GMT", async () => {
            const { weatherDataStore, openMeteoService } = makeStore({});

            await weatherDataStore.fetch({ latitude: 52.5, longitude: 13.4 });

            expect(openMeteoService.fetch).toHaveBeenCalledWith({
                latitude: 52.5,
                longitude: 13.4,
                timezone: "GMT",
            });
            expect(weatherDataStore.data?.latitude).toBe(52.5);
        });

        it("stays empty and reports an error when the service returns nothing", async () => {
            const { weatherDataStore } = makeStore(null);

            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            expect(weatherDataStore.data).toBeNull();
            expect(weatherDataStore.error).toBeInstanceOf(Error);
            expect(weatherDataStore.updatedAt).toBeNull();
            expect(weatherDataStore.current).toBeUndefined();
            expect(weatherDataStore.daily).toEqual([]);
            expect(weatherDataStore.hourly).toEqual([]);
        });

        it("is loading until the response comes and remembers when it came", async () => {
            const { weatherDataStore } = makeStore({});
            expect(weatherDataStore.isLoading).toBe(false);

            const promise = weatherDataStore.fetch(location);
            expect(weatherDataStore.isLoading).toBe(true);
            await promise;

            expect(weatherDataStore.isLoading).toBe(false);
            expect(weatherDataStore.error).toBeNull();
            expect(weatherDataStore.updatedAt).toBe(Date.parse("2026-12-01T10:25:00Z"));
        });

        it("does not throw when the first load fails", async () => {
            const { weatherDataStore, openMeteoService } = makeStore({});
            const error = new Error("offline");
            openMeteoService.fetch.mockRejectedValueOnce(error);

            await expect(weatherDataStore.fetch(location)).resolves.toBeUndefined();

            expect(weatherDataStore.data).toBeNull();
            expect(weatherDataStore.error).toBe(error);
            expect(weatherDataStore.isLoading).toBe(false);
        });

        it.each([
            ["fails", async () => { throw new Error("offline"); }],
            ["returns nothing", async () => null],
        ])("keeps the earlier forecast and its time when a refresh %s", async (_, response) => {
            const { weatherDataStore, openMeteoService } = makeStore({});
            await weatherDataStore.fetch(location);
            const { data, updatedAt } = weatherDataStore;

            jest.setSystemTime(new Date("2026-12-01T12:00:00Z"));
            openMeteoService.fetch.mockImplementationOnce(response);
            await weatherDataStore.fetch(location);

            expect(data).not.toBeNull();
            expect(weatherDataStore.data).toBe(data);
            expect(weatherDataStore.updatedAt).toBe(updatedAt);
            expect(weatherDataStore.error).toBeInstanceOf(Error);
        });

        it("clears the error after a successful load", async () => {
            const { weatherDataStore, openMeteoService } = makeStore({});
            openMeteoService.fetch.mockRejectedValueOnce(new Error("offline"));
            await weatherDataStore.fetch(location);

            await weatherDataStore.fetch(location);

            expect(weatherDataStore.error).toBeNull();
            expect(weatherDataStore.data).not.toBeNull();
        });

        it.each([
            ["response", (first: Deferred) => first.resolve({ latitude: 1, longitude: 1 })],
            ["failure", (first: Deferred) => first.reject(new Error("offline"))],
        ])("ignores a late %s of an older load", async (_, settle) => {
            const { weatherDataStore, openMeteoService } = makeStore({});
            let first!: Deferred;
            openMeteoService.fetch.mockImplementationOnce(() => new Promise((resolve, reject) => {
                first = { resolve, reject };
            }));

            const older = weatherDataStore.fetch({ latitude: 1, longitude: 1 });
            await weatherDataStore.fetch(location);
            settle(first);
            await older;

            expect(weatherDataStore.data?.latitude).toBe(52.5);
            expect(weatherDataStore.error).toBeNull();
            expect(weatherDataStore.isLoading).toBe(false);
        });
    });

    describe("hourly", () => {
        it("starts at the current hour and shows the next 24 hours", async () => {
            const time = hoursFrom("2026-12-01T00:00", 48);
            const { weatherDataStore } = makeStore({ hourly: makeHourly(time) });
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            const hourly = weatherDataStore.hourly;

            expect(hourly).toHaveLength(24);
            expect(hourly[0].time).toBe("2026-12-01T10:00");
            expect(hourly[23].time).toBe("2026-12-02T09:00");
        });

        it("takes every value from the same hour", async () => {
            const time = hoursFrom("2026-12-01T00:00", 48);
            const { weatherDataStore } = makeStore({ hourly: makeHourly(time) });
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            // 10:00 is index 10 in the series
            expect(weatherDataStore.hourly[0]).toEqual({
                time: "2026-12-01T10:00",
                temperature2m: 10,
                relativeHumidity2m: 110,
                weatherCode: 210,
                apparentTemperature: 310,
                precipitationProbability: 410,
                pressureMsl: 510,
                surfacePressure: 610,
                windSpeed10m: 810,
                windDirection10m: 910,
            });
        });

        it("shows fewer hours when the forecast ends sooner", async () => {
            const time = hoursFrom("2026-12-01T00:00", 15);
            const { weatherDataStore } = makeStore({ hourly: makeHourly(time) });
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            expect(weatherDataStore.hourly.map((h) => h.time)).toEqual(time.slice(10));
        });

        it("moves on when the clock passes into the next hour", async () => {
            const time = hoursFrom("2026-12-01T00:00", 48);
            const { weatherDataStore } = makeStore({ hourly: makeHourly(time) });
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            jest.setSystemTime(new Date("2026-12-01T11:00:00Z"));

            expect(weatherDataStore.hourly[0].time).toBe("2026-12-01T11:00");
        });

        it("falls back to the start of the data when the current hour is not in it", async () => {
            // a stale forecast from yesterday
            const time = hoursFrom("2026-11-29T00:00", 30);
            const { weatherDataStore } = makeStore({ hourly: makeHourly(time) });
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            expect(weatherDataStore.hourly[0].time).toBe("2026-11-29T00:00");
            expect(weatherDataStore.hourly).toHaveLength(24);
        });
    });

    describe("daily", () => {
        it("joins the daily series into one item per day", async () => {
            const { weatherDataStore } = makeStore({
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
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            expect(weatherDataStore.daily).toEqual([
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
            const { weatherDataStore } = makeStore({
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
            await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

            expect(weatherDataStore.daily[0].daylightDuration).toBe("00:00");
        });
    });

    it("exposes the current weather as is", async () => {
        const current = { temperature2m: 4.2, weatherCode: 3 };
        const { weatherDataStore } = makeStore({ current });
        await weatherDataStore.fetch({ latitude: 0, longitude: 0 });

        expect(weatherDataStore.current).toEqual(current);
    });
});
