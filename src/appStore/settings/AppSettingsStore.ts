import { makeObservable, observable, runInAction } from "mobx";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SHOW_WEATHER_FACTORS_KEY = "settings.showWeatherFactors";
const THEME_MODE_KEY = "settings.themeMode";

export const THEME_MODES = ["system", "light", "dark"] as const;
export type ThemeMode = typeof THEME_MODES[number];

const isThemeMode = (value: string | null): value is ThemeMode =>
    THEME_MODES.includes(value as ThemeMode);

// App-wide user preferences, persisted in AsyncStorage
class AppSettingsStore {
    public showWeatherFactors: boolean = true;
    public themeMode: ThemeMode = "system";

    constructor() {
        makeObservable(this, {
            showWeatherFactors: observable,
            themeMode: observable,
        });
    }

    public async load() {
        const [savedFactors, savedTheme] = await Promise.all([
            AsyncStorage.getItem(SHOW_WEATHER_FACTORS_KEY),
            AsyncStorage.getItem(THEME_MODE_KEY),
        ]);

        runInAction(() => {
            if (savedFactors !== null) {
                this.showWeatherFactors = savedFactors === "1";
            }
            if (isThemeMode(savedTheme)) {
                this.themeMode = savedTheme;
            }
        });
    }

    public async setShowWeatherFactors(value: boolean) {
        runInAction(() => {
            this.showWeatherFactors = value;
        });
        await AsyncStorage.setItem(SHOW_WEATHER_FACTORS_KEY, value ? "1" : "0");
    }

    public async setThemeMode(value: ThemeMode) {
        runInAction(() => {
            this.themeMode = value;
        });
        await AsyncStorage.setItem(THEME_MODE_KEY, value);
    }
}

export default AppSettingsStore;
