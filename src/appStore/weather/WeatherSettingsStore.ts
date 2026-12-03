import { makeObservable, observable, runInAction } from "mobx";
import { LocationCoords } from "@appTypes/LocationCoords";

// Add DB support for weather settings.
class WeatherSettingsStore {
    public currentLocation: LocationCoords | null = null;
    /** Nearest place name for `currentLocation`, null until resolved or when unknown */
    public locationName: string | null = null;

    constructor() {
        makeObservable(this, {
            currentLocation: observable,
            locationName: observable,
        });
    }

    public saveLocation(location: LocationCoords) {
        runInAction(() => {
            this.currentLocation = location;
            this.locationName = null;
        });
    }

    /** Ignored when the location has changed since the name was requested */
    public saveLocationName(location: LocationCoords, name: string | null) {
        const current = this.currentLocation;
        if (current?.latitude !== location.latitude || current.longitude !== location.longitude) return;

        runInAction(() => {
            this.locationName = name;
        });
    }
}

export default WeatherSettingsStore;
