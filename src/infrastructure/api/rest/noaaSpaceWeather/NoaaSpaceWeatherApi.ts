import { NoaaKpForecastResponse } from "@appTypes/spaceWeather/noaaKpForecastResponse";
import { NoaaAlertsResponse } from "@appTypes/spaceWeather/noaaAlertsResponse";
import apiUrls from "../core/apiUrls";
import AxiosHttpClient from "../core/httpClient/AxiosHttpClient";
import { IHttpClient } from "../core/httpClient/IHttpClient";

/** NOAA Space Weather Prediction Center: public, keyless JSON products */
class NoaaSpaceWeatherApi {
    private httpClient: IHttpClient = new AxiosHttpClient({
        baseURL: apiUrls.noaaSpaceWeather,
        timeout: 10000,
    });

    /** Planetary Kp for the past week plus the ~3-day forecast, 3-hour steps */
    public async fetchKpForecast() {
        const response = await this.httpClient.request<NoaaKpForecastResponse>({
            method: "GET",
            url: "/products/noaa-planetary-k-index-forecast.json",
            cacheTimeInSeconds: 300,
        });

        return response.data;
    }

    /** Space weather alerts, warnings, watches and summaries of the last days */
    public async fetchAlerts() {
        const response = await this.httpClient.request<NoaaAlertsResponse>({
            method: "GET",
            url: "/products/alerts.json",
            cacheTimeInSeconds: 300,
        });

        return response.data;
    }
}

export default NoaaSpaceWeatherApi;
