import { makeObservable, observable, runInAction } from "mobx";
import AirQualityService from "@services/airQuality/airQualityService";
import { AirQualityData } from "@services/airQuality/types/AirQualityData";
import { LocationCoords } from "@appTypes/LocationCoords";

type ConstructorArgsType = {
    airQualityService: AirQualityService;
};

/** Open-Meteo air quality of the weather screen's location: pollutants, European AQI and pollen */
class AirQualityStore {
    public data: AirQualityData | null = null;
    public isLoading: boolean = false;
    /** Error of the last load; earlier data is kept */
    public error: unknown = null;
    /** Location of the last load, for a retry from the air quality and pollen screens */
    public location: LocationCoords | null = null;

    private requestId: number = 0;

    constructor(protected args: ConstructorArgsType) {
        makeObservable(this, {
            data: observable.ref,
            isLoading: observable,
            error: observable,
            location: observable.ref,
        });
    }

    /** Never throws: a failure lands in `error`, so the weather screen still shows the weather */
    async fetch(location: LocationCoords) {
        const requestId = ++this.requestId;
        runInAction(() => {
            this.isLoading = true;
            this.location = location;
        });

        try {
            const data = await this.args.airQualityService.fetch(location);
            if (requestId !== this.requestId) return;

            runInAction(() => {
                this.data = data;
                this.error = null;
                this.isLoading = false;
            });
        } catch (error) {
            // a newer fetch has started; let it own the state
            if (requestId !== this.requestId) return;

            console.warn("AirQualityStore: failed to load", error);
            runInAction(() => {
                this.error = error;
                this.isLoading = false;
            });
        }
    }

    /** Loads the last location again; does nothing before the first load */
    async retry() {
        if (this.location) {
            await this.fetch(this.location);
        }
    }
}

export default AirQualityStore;
