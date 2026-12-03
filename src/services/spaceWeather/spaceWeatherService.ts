import NoaaSpaceWeatherApi from "@api/rest/noaaSpaceWeather/NoaaSpaceWeatherApi";
import { GeoMagneticAlert, KpForecastPoint } from "./types/KpForecast";
import { parseAlerts, parseKpForecast } from "./utils/spaceWeather.parsers";

class SpaceWeatherService {
    constructor(private api: NoaaSpaceWeatherApi) { }

    /** Kp history + forecast, sorted by time; invalid rows are dropped */
    public async fetchKpForecast(): Promise<KpForecastPoint[]> {
        const response = await this.api.fetchKpForecast();
        return parseKpForecast(response);
    }

    /** Geomagnetic bulletins only (radiation/radio ones are skipped), newest first */
    public async fetchGeoMagneticAlerts(): Promise<GeoMagneticAlert[]> {
        const response = await this.api.fetchAlerts();
        return parseAlerts(response);
    }
}

export default SpaceWeatherService;
