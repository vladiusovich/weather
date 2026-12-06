/* eslint-disable camelcase -- fixtures mirror the Open-Meteo API, which uses snake_case */
import AirQualityService from "../airQualityService";
import { airQualityRequestConfiguration } from "../airQuality.constants";
import { AirQualityResponse } from "@appTypes/weather/AirQualityResponse";

const makeService = (response: AirQualityResponse | null) => {
    const api = { fetchData: jest.fn(async () => response) };
    return { service: new AirQualityService(api as any), api };
};

const location = { latitude: 55.75, longitude: 37.62 };

/** A trimmed-down real answer: two hours; pollen of a European place out of season */
const response: AirQualityResponse = {
    latitude: 55.75,
    longitude: 37.625,
    timezone: "GMT",
    hourly: {
        time: ["2026-12-06T10:00", "2026-12-06T11:00"],
        european_aqi: [54, 61],
        european_aqi_pm2_5: [54, 61],
        european_aqi_pm10: [30, 33],
        european_aqi_nitrogen_dioxide: [40, 44],
        european_aqi_ozone: [8, 9],
        european_aqi_sulphur_dioxide: [12, null],
        pm2_5: [27.4, 31.2],
        pm10: [33.1, 36.8],
        nitrogen_dioxide: [48.3, 52.9],
        ozone: [18, 21],
        sulphur_dioxide: [14.2, null],
        alder_pollen: [0, 0],
        birch_pollen: [0, 0],
        grass_pollen: [0, 0],
        mugwort_pollen: [0, 0],
        olive_pollen: [0, 0],
        ragweed_pollen: [0, 0],
    },
};

describe("AirQualityService", () => {
    it("requests every variable for the hourly range of the weather factors", async () => {
        const { service, api } = makeService(response);

        await service.fetch(location);

        expect(api.fetchData).toHaveBeenCalledWith({ ...airQualityRequestConfiguration, ...location });
        expect(airQualityRequestConfiguration).toMatchObject({ past_hours: 48, forecast_hours: 72, timezone: "GMT" });
        expect(airQualityRequestConfiguration.hourly).toHaveLength(17);
    });

    it("maps the answer by pollutant and pollen type", async () => {
        const { service } = makeService(response);

        const data = await service.fetch(location);

        expect(data?.hourly.time).toEqual(response.hourly!.time);
        expect(data?.hourly.europeanAqi).toEqual([54, 61]);
        expect(data?.hourly.pollutantAqi.pm25).toEqual([54, 61]);
        expect(data?.hourly.pollutantAqi.sulphurDioxide).toEqual([12, null]);
        expect(data?.hourly.concentration.nitrogenDioxide).toEqual([48.3, 52.9]);
        expect(data?.hourly.pollen.birch).toEqual([0, 0]);
    });

    it("fills a variable the API did not return with nulls", async () => {
        const { birch_pollen, ...rest } = response.hourly!;
        const { service } = makeService({ ...response, hourly: { ...rest, time: rest.time } });

        const data = await service.fetch(location);

        expect(data?.hourly.pollen.birch).toEqual([null, null]);
    });

    it("gives null without hourly data", async () => {
        expect(await makeService(null).service.fetch(location)).toBeNull();
        expect(await makeService({ latitude: 1, longitude: 2 }).service.fetch(location)).toBeNull();
    });
});
