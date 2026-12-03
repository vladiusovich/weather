import GeoMagneticApi from "./gfzGeoMagnetic/GeoMagneticApi";
import OpenMeteoApi from "./openMeteo/OpenMeteoApi";
import NoaaSpaceWeatherApi from "./noaaSpaceWeather/NoaaSpaceWeatherApi";

export interface AppApiLayer {
    geoMagneticApi: GeoMagneticApi,
    meteo: OpenMeteoApi;
    noaaSpaceWeather: NoaaSpaceWeatherApi;
}
