/* eslint-disable camelcase -- fixtures mirror the NOAA SWPC JSON, which uses snake_case */
import SpaceWeatherService from "../spaceWeatherService";

const makeService = () => {
    const api = {
        fetchKpForecast: jest.fn(async () => [
            { time_tag: "2026-12-03T03:00:00", kp: 2.33, observed: "estimated", noaa_scale: null },
        ]),
        fetchAlerts: jest.fn(async () => [{
            product_id: "K05A",
            issue_datetime: "2026-12-03 01:10:00.000",
            message: "Space Weather Message Code: ALTK05\r\nIssue Time: 2026 Dec 03 0110 UTC\r\n\r\nALERT: Geomagnetic K-index of 5",
        }]),
    };
    return { service: new SpaceWeatherService(api as any), api };
};

/** Parsing itself is covered in spaceWeather.parsers.test.ts; here only the API -> parser wiring */
describe("SpaceWeatherService", () => {
    it("fetches Kp and returns parsed points", async () => {
        const { service, api } = makeService();

        const points = await service.fetchKpForecast();

        expect(api.fetchKpForecast).toHaveBeenCalledTimes(1);
        expect(points).toEqual([{ time: "2026-12-03T03:00:00.000Z", kp: 2.33, status: "estimated", stormLevel: 0 }]);
    });

    it("fetches alerts and returns parsed geomagnetic bulletins", async () => {
        const { service, api } = makeService();

        const alerts = await service.fetchGeoMagneticAlerts();

        expect(api.fetchAlerts).toHaveBeenCalledTimes(1);
        expect(alerts).toMatchObject([{ code: "ALTK05", kind: "alert", stormLevel: 1 }]);
    });

    it("passes API errors through", async () => {
        const { service, api } = makeService();
        api.fetchKpForecast.mockRejectedValueOnce(new Error("offline"));

        await expect(service.fetchKpForecast()).rejects.toThrow("offline");
    });
});
