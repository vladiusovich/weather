import { AppServicesRootType } from "@services/AppServicesRootType";
import AppStoreType from "../appStore/AppStoreType";
import DiaryStore from "../appStore/diary/DiaryStore";
import WeatherStore from "../appStore/weather/WeatherStore";
import AppSettingsStore from "../appStore/settings/AppSettingsStore";

const initAppStore = async (services: AppServicesRootType) => {
    const settings = new AppSettingsStore();
    await settings.load();

    const appStore: AppStoreType = {
        weather: new WeatherStore(services),
        diary: new DiaryStore(services),
        settings,
    };

    return appStore;
};

export default initAppStore;
