import { AppServicesRootType } from "@services/AppServicesRootType";
import SpaceWeatherStore from "./SpaceWeatherStore";
import AirQualityStore from "./AirQualityStore";
import WeatherDataStore from "./WeatherDataStore";
import WeatherSettingsStore from "./WeatherSettingsStore";

class WeatherStore {
    public weatherData: WeatherDataStore;
    public weatherSettings: WeatherSettingsStore;
    public spaceWeatherStore: SpaceWeatherStore;
    public airQualityStore: AirQualityStore;

    constructor(services: AppServicesRootType) {
        this.weatherSettings = new WeatherSettingsStore();
        this.spaceWeatherStore = new SpaceWeatherStore({
            spaceWeatherService: services.spaceWeatherService,
        });
        this.airQualityStore = new AirQualityStore({
            airQualityService: services.airQualityService,
        });
        this.weatherData = new WeatherDataStore({
            weatherSettings: this.weatherSettings,
            openMeteoService: services.openMeteoService,
        });
    }
}

export default WeatherStore;
