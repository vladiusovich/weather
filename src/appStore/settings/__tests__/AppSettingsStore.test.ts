import AsyncStorage from "@react-native-async-storage/async-storage";
import AppSettingsStore from "../AppSettingsStore";

// jest.mock factories are hoisted above imports, so the mock has to be required inline
jest.mock("@react-native-async-storage/async-storage", () =>
    // eslint-disable-next-line global-require, @typescript-eslint/no-require-imports
    require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const KEY = "settings.showWeatherFactors";

describe("AppSettingsStore", () => {
    beforeEach(async () => {
        await AsyncStorage.clear();
    });

    it("shows weather factors by default when nothing is saved", async () => {
        const store = new AppSettingsStore();

        await store.load();

        expect(store.showWeatherFactors).toBe(true);
    });

    it("loads a saved 'hidden' value", async () => {
        await AsyncStorage.setItem(KEY, "0");
        const store = new AppSettingsStore();

        await store.load();

        expect(store.showWeatherFactors).toBe(false);
    });

    it("loads a saved 'shown' value", async () => {
        await AsyncStorage.setItem(KEY, "1");
        const store = new AppSettingsStore();

        await store.load();

        expect(store.showWeatherFactors).toBe(true);
    });

    it("updates the value immediately and persists it", async () => {
        const store = new AppSettingsStore();

        const pending = store.setShowWeatherFactors(false);
        // the UI must react before the write finishes
        expect(store.showWeatherFactors).toBe(false);
        await pending;

        expect(await AsyncStorage.getItem(KEY)).toBe("0");
    });

    it("keeps the value across store instances (app restart)", async () => {
        await new AppSettingsStore().setShowWeatherFactors(false);

        const restarted = new AppSettingsStore();
        await restarted.load();

        expect(restarted.showWeatherFactors).toBe(false);
    });
});

describe("AppSettingsStore theme mode", () => {
    const THEME_KEY = "settings.themeMode";

    beforeEach(async () => {
        await AsyncStorage.clear();
    });

    it("follows the system theme by default", async () => {
        const store = new AppSettingsStore();

        await store.load();

        expect(store.themeMode).toBe("system");
    });

    it("loads a saved theme mode", async () => {
        await AsyncStorage.setItem(THEME_KEY, "light");
        const store = new AppSettingsStore();

        await store.load();

        expect(store.themeMode).toBe("light");
    });

    it("ignores an unknown saved value", async () => {
        await AsyncStorage.setItem(THEME_KEY, "purple");
        const store = new AppSettingsStore();

        await store.load();

        expect(store.themeMode).toBe("system");
    });

    it("updates the mode immediately and keeps it across restarts", async () => {
        const store = new AppSettingsStore();

        const pending = store.setThemeMode("dark");
        expect(store.themeMode).toBe("dark");
        await pending;

        const restarted = new AppSettingsStore();
        await restarted.load();

        expect(restarted.themeMode).toBe("dark");
    });
});
