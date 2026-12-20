import OpenMeteoAirQualityApi from "@api/rest/openMeteoAirQuality/OpenMeteoAirQualityApi";
import { AirQualityResponse } from "@appTypes/weather/AirQualityResponse";
import { AirQualityVariable } from "@appTypes/weather/AirQualityRequest";
import { LocationCoords } from "@appTypes/LocationCoords";
import { airQualityRequestConfiguration, POLLEN_VARIABLES, POLLUTANT_VARIABLES } from "./airQuality.constants";
import { AIR_POLLUTANTS, AirPollutant } from "@domain/factors/airPollutant";
import { POLLEN_TYPES, PollenType } from "@domain/factors/pollenType";
import { AirQualityData } from "./types/AirQualityData";

class AirQualityService {
    constructor(private api: OpenMeteoAirQualityApi) { }

    /** Hourly pollutants, European AQI and pollen, 48 hours back and 72 hours ahead; null without hourly data */
    public async fetch(location: LocationCoords): Promise<AirQualityData | null> {
        const response = await this.api.fetchData({
            ...airQualityRequestConfiguration,
            ...location,
        });

        return AirQualityService.mapResponse(response);
    }

    private static mapResponse(response: AirQualityResponse | null): AirQualityData | null {
        const hourly = response?.hourly;
        if (!response || !hourly?.time?.length) {
            return null;
        }

        // a variable the API did not return becomes nulls, so every series is as long as `time`
        const series = (variable: AirQualityVariable) => {
            const values = hourly[variable];
            return hourly.time.map((_, i) => {
                const value = values?.[i];
                return typeof value === "number" && Number.isFinite(value) ? value : null;
            });
        };
        const byPollutant = (pick: (v: typeof POLLUTANT_VARIABLES[AirPollutant]) => AirQualityVariable) => Object.fromEntries(
            AIR_POLLUTANTS.map(p => [p, series(pick(POLLUTANT_VARIABLES[p]))]),
        ) as Record<AirPollutant, (number | null)[]>;

        return {
            latitude: response.latitude,
            longitude: response.longitude,
            hourly: {
                time: hourly.time,
                europeanAqi: series("european_aqi"),
                pollutantAqi: byPollutant(v => v.aqi),
                concentration: byPollutant(v => v.concentration),
                pollen: Object.fromEntries(
                    POLLEN_TYPES.map(p => [p, series(POLLEN_VARIABLES[p])]),
                ) as Record<PollenType, (number | null)[]>,
            },
        };
    }
}

export default AirQualityService;
