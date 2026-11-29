import DiaryStore from "./diary/DiaryStore";
import WeatherStore from "./weather/WeatherStore";
import AppSettingsStore from "./settings/AppSettingsStore";

interface AppStoreType {
    weather: WeatherStore;
    diary: DiaryStore;
    settings: AppSettingsStore;
}

export default AppStoreType;
