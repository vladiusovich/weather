import { makeObservable, observable, runInAction } from "mobx";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SHOW_WEATHER_FACTORS_KEY = "settings.showWeatherFactors";

// App-wide user preferences, persisted in AsyncStorage
class AppSettingsStore {
    public showWeatherFactors: boolean = true;

    constructor() {
        makeObservable(this, {
            showWeatherFactors: observable,
        });
    }

    public async load() {
        const saved = await AsyncStorage.getItem(SHOW_WEATHER_FACTORS_KEY);

        runInAction(() => {
            if (saved !== null) {
                this.showWeatherFactors = saved === "1";
            }
        });
    }

    public async setShowWeatherFactors(value: boolean) {
        runInAction(() => {
            this.showWeatherFactors = value;
        });
        await AsyncStorage.setItem(SHOW_WEATHER_FACTORS_KEY, value ? "1" : "0");
    }
}

export default AppSettingsStore;
