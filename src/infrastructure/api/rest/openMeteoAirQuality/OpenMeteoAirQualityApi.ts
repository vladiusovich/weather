import { IHttpClient } from "../core/httpClient/IHttpClient";
import { AirQualityRequest } from "@appTypes/weather/AirQualityRequest";
import { AirQualityResponse } from "@appTypes/weather/AirQualityResponse";

/** Open-Meteo Air Quality API: CAMS pollutants, European AQI and pollen; keyless */
class OpenMeteoAirQualityApi {
    constructor(private readonly httpClient: IHttpClient) {}

    public async fetchData(request: AirQualityRequest) {
        const response = await this.httpClient.request<AirQualityResponse>({
            method: "GET",
            url: "/air-quality",
            params: { ...request, hourly: request.hourly.join(",") },
            cacheTimeInSeconds: 1800,
        });

        return response.data;
    }
}

export default OpenMeteoAirQualityApi;
