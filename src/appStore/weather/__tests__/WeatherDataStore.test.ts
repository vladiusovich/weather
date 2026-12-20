import WeatherDataStore from "../WeatherDataStore";
import WeatherSettingsStore from "../WeatherSettingsStore";
import { MeteoData } from "@services/weather/types/models/MeteoData";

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
        it("asks for the weather at the given location", async () => {
            const { weatherDataStore, openMeteoService } = makeStore({});

            await weatherDataStore.fetch({ latitude: 52.5, longitude: 13.4 });

            expect(openMeteoService.fetch).toHaveBeenCalledWith({ latitude: 52.5, longitude: 13.4 });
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
