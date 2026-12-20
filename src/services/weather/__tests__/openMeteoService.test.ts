/* eslint-disable camelcase -- fixtures mirror the Open-Meteo API, which uses snake_case */
import OpenMeteoService from "../openMeteoService";
import { openMeteo } from "../openMeteo.constants";
import { MeteoResponse } from "@appTypes/weather/MeteoResponse";

const makeService = (response: MeteoResponse | null) => {
    const api = { fetchData: jest.fn(async () => response) };
    return { service: new OpenMeteoService(api as any), api };
};

const request = { latitude: 52.5, longitude: 13.4 };

/** Times come as epoch seconds */
const epoch = (iso: string) => Date.parse(`${iso}Z`) / 1000;

/** A trimmed-down real Open-Meteo answer: two hours, two days */
const fullResponse: MeteoResponse = {
    latitude: 52.52,
    longitude: 13.42,
    timezone: "Europe/Berlin",
    utc_offset_seconds: 3600,
    current: {
        time: epoch("2026-12-01T10:00"),
        weather_code: 3,
        temperature_2m: 4.2,
        apparent_temperature: 1.1,
        temperature_2m_max: 6,
        temperature_2m_min: -2,
        precipitation: 0.3,
    },
    hourly: {
        time: [epoch("2026-12-01T10:00"), epoch("2026-12-01T11:00")],
        weather_code: [3, 61],
        apparent_temperature: [1.1, 0.4],
        temperature_2m_max: [6, 6],
        temperature_2m_min: [-2, -2],
        temperature_2m: [4.2, 3.9],
        relative_humidity_2m: [87, 90],
        dew_point_2m: [2.2, 2.4],
        precipitation_probability: [20, 55],
        pressure_msl: [1012.4, 1011.8],
        surface_pressure: [1001.2, 1000.6],
        wind_speed_10m: [5.2, null],
        wind_direction_10m: [315, null],
        wind_gusts_10m: [9.4, null],
    },
    daily: {
        // local midnights
        time: [epoch("2026-11-30T23:00"), epoch("2026-12-01T23:00")],
        weather_code: [3, 61],
        precipitation_probability_mean: [30, 70],
        temperature_2m_max: [6, 8],
        temperature_2m_min: [-2, 1],
        sunrise: [epoch("2026-12-01T07:10"), epoch("2026-12-02T07:12")],
        sunset: [epoch("2026-12-01T15:55"), epoch("2026-12-02T15:54")],
        daylight_duration: [31_500, 31_320],
    },
    current_units: {
        weather_code: "wmo code",
        apparent_temperature: "°C",
        temperature_2m_max: "°C",
        temperature_2m_min: "°C",
    },
    daily_units: {
        weather_code: "wmo code",
        precipitation_probability_mean: "%",
        temperature_2m_max: "°C",
        temperature_2m_min: "°C",
    },
    hourly_units: {
        weather_code: "wmo code",
        apparent_temperature: "°C",
        temperature_2m_max: "°C",
        temperature_2m_min: "°C",
        temperature_2m: "°C",
        relative_humidity_2m: "%",
        dew_point_2m: "°C",
        precipitation_probability: "%",
        pressure_msl: "hPa",
        surface_pressure: "hPa",
        wind_speed_10m: "m/s",
        wind_direction_10m: "°",
        wind_gusts_10m: "m/s",
    },
};

describe("OpenMeteoService", () => {
    describe("request", () => {
        it("asks for the configured variables at the given location", async () => {
            const { service, api } = makeService(null);

            await service.fetch(request);

            expect(api.fetchData).toHaveBeenCalledWith({
                ...openMeteo.requestConfiguration,
                ...request,
            });
        });

        it("asks for wind in m/s: the API answers in km/h by default", () => {
            expect(openMeteo.requestConfiguration.wind_speed_unit).toBe("ms");
        });

        it("asks for days of the place and times in UTC", () => {
            expect(openMeteo.requestConfiguration.timezone).toBe("auto");
            expect(openMeteo.requestConfiguration.timeformat).toBe("unixtime");
        });

        it("lets the caller override the configured variables", async () => {
            const { service, api } = makeService(null);

            await service.fetch({ ...request, hourly: ["temperature_2m"] } as any);

            expect(api.fetchData).toHaveBeenCalledWith(expect.objectContaining({
                hourly: ["temperature_2m"],
                daily: openMeteo.requestConfiguration.daily,
            }));
        });
    });

    describe("response mapping", () => {
        it("returns null when the api returns nothing", async () => {
            const { service } = makeService(null);

            expect(await service.fetch(request)).toBeNull();
        });

        it("maps a full response field by field", async () => {
            const { service } = makeService(fullResponse);

            expect(await service.fetch(request)).toEqual({
                latitude: 52.52,
                longitude: 13.42,
                timezone: "Europe/Berlin",
                current: {
                    weatherCode: 3,
                    temperature2m: 4.2,
                    apparentTemperature: 1.1,
                    temperature2mMax: 6,
                    temperature2mMin: -2,
                    precipitation: 0.3,
                    timezone: "Europe/Berlin",
                },
                hourly: {
                    time: ["2026-12-01T10:00", "2026-12-01T11:00"],
                    weatherCode: [3, 61],
                    apparentTemperature: [1.1, 0.4],
                    temperature2mMax: [6, 6],
                    temperature2mMin: [-2, -2],
                    temperature2m: [4.2, 3.9],
                    relativeHumidity2m: [87, 90],
                    dewPoint2m: [2.2, 2.4],
                    precipitationProbability: [20, 55],
                    pressureMsl: [1012.4, 1011.8],
                    surfacePressure: [1001.2, 1000.6],
                    windSpeed10m: [5.2, null],
                    windDirection10m: [315, null],
                    windGusts10m: [9.4, null],
                },
                daily: {
                    time: ["2026-12-01", "2026-12-02"],
                    weatherCode: [3, 61],
                    precipitationProbabilityMean: [30, 70],
                    temperature2mMax: [6, 8],
                    temperature2mMin: [-2, 1],
                    sunrise: ["2026-12-01T07:10", "2026-12-02T07:12"],
                    sunset: ["2026-12-01T15:55", "2026-12-02T15:54"],
                    daylightDuration: [31_500, 31_320],
                },
                currentUnits: {
                    weatherCode: "wmo code",
                    apparentTemperature: "°C",
                    temperature2mMax: "°C",
                    temperature2mMin: "°C",
                },
                dailyUnits: {
                    weatherCode: "wmo code",
                    precipitationProbabilityMean: "%",
                    temperature2mMax: "°C",
                    temperature2mMin: "°C",
                },
                hourlyUnits: {
                    weatherCode: "wmo code",
                    apparentTemperature: "°C",
                    temperature2mMax: "°C",
                    temperature2mMin: "°C",
                    temperature2m: "°C",
                    relativeHumidity2m: "%",
                    dewPoint2m: "°C",
                    precipitationProbability: "%",
                    pressureMsl: "hPa",
                    surfacePressure: "hPa",
                    windSpeed10m: "m/s",
                    windDirection10m: "°",
                    windGusts10m: "m/s",
                },
            });
        });

        it("labels hours and days of a half-hour zone correctly", async () => {
            const { service } = makeService({
                latitude: 28.6,
                longitude: 77.2,
                utc_offset_seconds: 19_800,
                // the API's label of the values for 18:00 UTC
                hourly: { time: [epoch("2026-12-18T17:30")] },
                daily: { time: [epoch("2026-12-18T18:30")] },
            });

            const data = await service.fetch(request);

            expect(data?.hourly?.time).toEqual(["2026-12-18T18:00"]);
            expect(data?.daily?.time).toEqual(["2026-12-19"]);
        });

        it("keeps the days in place when a sunrise is missing", async () => {
            const { service } = makeService({
                latitude: 1,
                longitude: 2,
                daily: { time: [0, 86_400], sunrise: [null, epoch("1970-01-02T06:00")] },
            });

            expect((await service.fetch(request))?.daily?.sunrise).toEqual(["", "1970-01-02T06:00"]);
        });

        it("leaves out the periods the response does not have", async () => {
            const { service } = makeService({ latitude: 1, longitude: 2 });

            const data = await service.fetch(request);

            expect(data).toMatchObject({ latitude: 1, longitude: 2 });
            expect(data?.current).toBeUndefined();
            expect(data?.hourly).toBeUndefined();
            expect(data?.daily).toBeUndefined();
            expect(data?.currentUnits).toBeUndefined();
            expect(data?.dailyUnits).toBeUndefined();
            expect(data?.hourlyUnits).toBeUndefined();
        });

        it("turns missing series into empty arrays", async () => {
            const { service } = makeService({
                latitude: 1,
                longitude: 2,
                hourly: { time: [epoch("2026-12-01T10:00")] },
                daily: { time: [epoch("2026-12-01T00:00")] },
            });

            const data = await service.fetch(request);

            expect(data?.hourly?.time).toEqual(["2026-12-01T10:00"]);
            expect(data?.hourly?.temperature2m).toEqual([]);
            expect(data?.hourly?.surfacePressure).toEqual([]);
            expect(data?.daily?.time).toEqual(["2026-12-01"]);
            expect(data?.daily?.sunrise).toEqual([]);
            expect(data?.daily?.daylightDuration).toEqual([]);
        });

        it("turns null current values into undefined", async () => {
            const { service } = makeService({
                latitude: 1,
                longitude: 2,
                current: { time: epoch("2026-12-01T10:00"), temperature_2m: null, weather_code: 0 },
            });

            const data = await service.fetch(request);

            expect(data?.current?.temperature2m).toBeUndefined();
            // 0 is a real value (clear sky), not a missing one
            expect(data?.current?.weatherCode).toBe(0);
        });
    });
});
