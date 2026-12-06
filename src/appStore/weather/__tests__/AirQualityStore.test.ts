import AirQualityStore from "../AirQualityStore";
import { AirQualityData } from "@services/airQuality/types/AirQualityData";

const location = { latitude: 55.75, longitude: 37.62 };
const data = { latitude: 55.75, longitude: 37.62, hourly: { time: ["2026-12-06T10:00"] } } as AirQualityData;

const makeStore = (fetch: jest.Mock = jest.fn(async () => data)) => {
    const service = { fetch };
    return { airQualityStore: new AirQualityStore({ airQualityService: service as any }), service };
};

describe("AirQualityStore", () => {
    beforeEach(() => {
        jest.spyOn(console, "warn").mockImplementation(() => { });
    });
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("starts empty", () => {
        const { airQualityStore } = makeStore();

        expect(airQualityStore.data).toBeNull();
        expect(airQualityStore.isLoading).toBe(false);
        expect(airQualityStore.error).toBeNull();
        expect(airQualityStore.location).toBeNull();
    });

    it("loads the data of a location", async () => {
        const { airQualityStore, service } = makeStore();

        const promise = airQualityStore.fetch(location);
        expect(airQualityStore.isLoading).toBe(true);
        await promise;

        expect(service.fetch).toHaveBeenCalledWith(location);
        expect(airQualityStore.data).toBe(data);
        expect(airQualityStore.isLoading).toBe(false);
        expect(airQualityStore.error).toBeNull();
        expect(airQualityStore.location).toBe(location);
    });

    it("keeps earlier data and does not throw when a load fails", async () => {
        const fetch = jest.fn(async () => data);
        const { airQualityStore } = makeStore(fetch);
        await airQualityStore.fetch(location);

        const error = new Error("down");
        fetch.mockImplementationOnce(async () => { throw error; });
        await expect(airQualityStore.fetch(location)).resolves.toBeUndefined();

        expect(airQualityStore.data).toBe(data);
        expect(airQualityStore.error).toBe(error);
        expect(airQualityStore.isLoading).toBe(false);
    });

    it("lets the newest load own the state", async () => {
        let resolveFirst: (value: AirQualityData) => void = () => { };
        const newer = { ...data, latitude: 1 };
        const fetch = jest.fn()
            .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
            .mockImplementationOnce(async () => newer);
        const { airQualityStore } = makeStore(fetch);

        const first = airQualityStore.fetch(location);
        await airQualityStore.fetch({ latitude: 1, longitude: 2 });
        resolveFirst(data);
        await first;

        expect(airQualityStore.data).toBe(newer);
    });

    it("retries the last location", async () => {
        const { airQualityStore, service } = makeStore();

        await airQualityStore.retry();
        expect(service.fetch).not.toHaveBeenCalled();

        await airQualityStore.fetch(location);
        await airQualityStore.retry();
        expect(service.fetch).toHaveBeenCalledTimes(2);
        expect(service.fetch).toHaveBeenLastCalledWith(location);
    });
});
