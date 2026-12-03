import WeatherSettingsStore from "../WeatherSettingsStore";

describe("WeatherSettingsStore", () => {
    it("saves the name for the current location", () => {
        const weatherSettingsStore = new WeatherSettingsStore();
        const location = { latitude: 52.52, longitude: 13.4 };

        weatherSettingsStore.saveLocation(location);
        weatherSettingsStore.saveLocationName(location, "Berlin, Germany");

        expect(weatherSettingsStore.locationName).toBe("Berlin, Germany");
    });

    it("resets the name when the location changes", () => {
        const weatherSettingsStore = new WeatherSettingsStore();
        const location = { latitude: 52.52, longitude: 13.4 };

        weatherSettingsStore.saveLocation(location);
        weatherSettingsStore.saveLocationName(location, "Berlin, Germany");
        weatherSettingsStore.saveLocation({ latitude: 48.14, longitude: 11.58 });

        expect(weatherSettingsStore.locationName).toBeNull();
    });

    it("ignores a name resolved for a previous location", () => {
        const weatherSettingsStore = new WeatherSettingsStore();
        const berlin = { latitude: 52.52, longitude: 13.4 };
        const munich = { latitude: 48.14, longitude: 11.58 };

        weatherSettingsStore.saveLocation(berlin);
        weatherSettingsStore.saveLocation(munich);
        weatherSettingsStore.saveLocationName(berlin, "Berlin, Germany");

        expect(weatherSettingsStore.locationName).toBeNull();
    });
});
