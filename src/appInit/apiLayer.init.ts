import GeoMagneticApi from "@api/rest/gfzGeoMagnetic/GeoMagneticApi";
import { AppApiLayer } from "@api/rest/AppApiLayer";
import apiUrls from "@api/rest/apiUrls";
import AxiosHttpClient from "@api/rest/core/httpClient/AxiosHttpClient";
import { IHttpClient } from "@api/rest/core/httpClient/IHttpClient";
import OpenMeteoApi from "@api/rest/openMeteo/OpenMeteoApi";
import OpenMeteoAirQualityApi from "@api/rest/openMeteoAirQuality/OpenMeteoAirQualityApi";
import NoaaSpaceWeatherApi from "@api/rest/noaaSpaceWeather/NoaaSpaceWeatherApi";

const REQUEST_TIMEOUT_MS = 10000;

const createHttpClient = (baseURL: string): IHttpClient =>
    new AxiosHttpClient({ baseURL, timeout: REQUEST_TIMEOUT_MS });

const initApiLayer = async (): Promise<AppApiLayer> => {
    const api = {
        geoMagneticApi: new GeoMagneticApi(createHttpClient(apiUrls.geoMagnetic)),
        meteo: new OpenMeteoApi(createHttpClient(apiUrls.meteo)),
        airQuality: new OpenMeteoAirQualityApi(createHttpClient(apiUrls.airQuality)),
        noaaSpaceWeather: new NoaaSpaceWeatherApi(createHttpClient(apiUrls.noaaSpaceWeather)),
    };

    return api;
};

export default initApiLayer;
