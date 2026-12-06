import GeoMagneticApi from "./gfzGeoMagnetic/GeoMagneticApi";
import OpenMeteoApi from "./openMeteo/OpenMeteoApi";
import OpenMeteoAirQualityApi from "./openMeteoAirQuality/OpenMeteoAirQualityApi";
import NoaaSpaceWeatherApi from "./noaaSpaceWeather/NoaaSpaceWeatherApi";

export interface AppApiLayer {
    geoMagneticApi: GeoMagneticApi,
    meteo: OpenMeteoApi;
    airQuality: OpenMeteoAirQualityApi;
    noaaSpaceWeather: NoaaSpaceWeatherApi;
}
