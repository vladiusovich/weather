import SpaceWeatherStore from "../SpaceWeatherStore";
import { KpForecastPoint } from "@domain/factors/kpForecast";
import { GeoMagneticAlert } from "@services/spaceWeather/types/GeoMagneticAlert";

const kpPoint: KpForecastPoint = { time: "2026-12-03T00:00:00.000Z", kp: 2.33, status: "observed", stormLevel: 0 };
const alert: GeoMagneticAlert = {
    productId: "A20F",
    code: "WATA20",
    kind: "watch",
    issuedAt: "2026-12-02T17:03:10.203Z",
    title: "WATCH: Geomagnetic Storm Category G1 Predicted",
    stormLevel: 1,
    message: "",
};

const makeStore = (overrides: Partial<Record<"fetchKpForecast" | "fetchGeoMagneticAlerts", jest.Mock>> = {}) => {
    const service = {
        fetchKpForecast: jest.fn(async () => [kpPoint]),
        fetchGeoMagneticAlerts: jest.fn(async () => [alert]),
        ...overrides,
    };
    return { spaceWeatherStore: new SpaceWeatherStore({ spaceWeatherService: service as any }), service };
};

describe("SpaceWeatherStore", () => {
    beforeEach(() => {
        jest.spyOn(console, "warn").mockImplementation(() => { });
    });
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("starts empty", () => {
        const { spaceWeatherStore } = makeStore();

        expect(spaceWeatherStore.kp).toEqual([]);
        expect(spaceWeatherStore.alerts).toEqual([]);
        expect(spaceWeatherStore.hasData).toBe(false);
        expect(spaceWeatherStore.isLoading).toBe(false);
        expect(spaceWeatherStore.updatedAt).toBeNull();
    });

    it("loads Kp and alerts", async () => {
        const { spaceWeatherStore } = makeStore();

        const promise = spaceWeatherStore.fetch();
        expect(spaceWeatherStore.isLoading).toBe(true);
        await promise;

        expect(spaceWeatherStore.kp).toEqual([kpPoint]);
        expect(spaceWeatherStore.alerts).toEqual([alert]);
        expect(spaceWeatherStore.hasData).toBe(true);
        expect(spaceWeatherStore.isLoading).toBe(false);
        expect(spaceWeatherStore.error).toBeNull();
        expect(spaceWeatherStore.updatedAt).not.toBeNull();
    });

    it("keeps partial data when only one request fails", async () => {
        const { spaceWeatherStore } = makeStore({ fetchGeoMagneticAlerts: jest.fn(async () => { throw new Error("alerts down"); }) });

        await spaceWeatherStore.fetch();

        expect(spaceWeatherStore.kp).toEqual([kpPoint]);
        expect(spaceWeatherStore.alerts).toEqual([]);
        expect(spaceWeatherStore.error).toBeNull();
    });

    it("sets the error and keeps earlier data when both requests fail", async () => {
        const { spaceWeatherStore, service } = makeStore();
        await spaceWeatherStore.fetch();

        const failure = new Error("offline");
        service.fetchKpForecast.mockRejectedValueOnce(failure);
        service.fetchGeoMagneticAlerts.mockRejectedValueOnce(failure);
        await expect(spaceWeatherStore.fetch()).resolves.toBeUndefined();

        expect(spaceWeatherStore.error).toBe(failure);
        expect(spaceWeatherStore.kp).toEqual([kpPoint]);
        expect(spaceWeatherStore.isLoading).toBe(false);
    });

    it("ignores a stale response when a newer fetch has started", async () => {
        let resolveFirst!: (value: KpForecastPoint[]) => void;
        const { spaceWeatherStore, service } = makeStore();
        service.fetchKpForecast.mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve; }));

        const first = spaceWeatherStore.fetch();
        const newer = { ...kpPoint, kp: 5 };
        service.fetchKpForecast.mockResolvedValueOnce([newer]);
        await spaceWeatherStore.fetch();

        resolveFirst([kpPoint]);
        await first;

        expect(spaceWeatherStore.kp).toEqual([newer]);
    });
});
