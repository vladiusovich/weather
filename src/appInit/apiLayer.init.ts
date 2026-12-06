import GeoMagneticApi from "@api/rest/gfzGeoMagnetic/GeoMagneticApi";
import { AppApiLayer } from "@api/rest/AppApiLayer";
import OpenMeteoApi from "@api/rest/openMeteo/OpenMeteoApi";
import OpenMeteoAirQualityApi from "@api/rest/openMeteoAirQuality/OpenMeteoAirQualityApi";
import NoaaSpaceWeatherApi from "@api/rest/noaaSpaceWeather/NoaaSpaceWeatherApi";

const initApiLayer = async (): Promise<AppApiLayer> => {
    const api = {
        geoMagneticApi: new GeoMagneticApi(),
        meteo: new OpenMeteoApi(),
        airQuality: new OpenMeteoAirQualityApi(),
        noaaSpaceWeather: new NoaaSpaceWeatherApi(),
    };

    return api;
};

export default initApiLayer;
