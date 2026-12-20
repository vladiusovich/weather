import { makeObservable, observable, runInAction } from "mobx";
import SpaceWeatherService from "@services/spaceWeather/spaceWeatherService";
import { KpForecastPoint } from "@domain/factors/kpForecast";
import { GeoMagneticAlert } from "@services/spaceWeather/types/GeoMagneticAlert";

type ConstructorArgsType = {
    spaceWeatherService: SpaceWeatherService;
};

/** NOAA SWPC data: Kp history + 3-day forecast and geomagnetic bulletins */
class SpaceWeatherStore {
    public kp: KpForecastPoint[] = [];
    public alerts: GeoMagneticAlert[] = [];
    public isLoading: boolean = false;
    /** Set only when both requests failed; partial data is still shown */
    public error: unknown = null;
    /** Epoch ms of the last successful load */
    public updatedAt: number | null = null;

    private requestId: number = 0;

    constructor(protected args: ConstructorArgsType) {
        makeObservable(this, {
            kp: observable.ref,
            alerts: observable.ref,
            isLoading: observable,
            error: observable,
            updatedAt: observable,
        });
    }

    public get hasData() {
        return this.kp.length > 0;
    }

    /** Never throws: failures land in `error`, earlier data is kept */
    async fetch() {
        const requestId = ++this.requestId;
        runInAction(() => {
            this.isLoading = true;
        });

        const [kpResult, alertsResult] = await Promise.allSettled([
            this.args.spaceWeatherService.fetchKpForecast(),
            this.args.spaceWeatherService.fetchGeoMagneticAlerts(),
        ]);

        // a newer fetch has started; let it own the state
        if (requestId !== this.requestId) return;

        runInAction(() => {
            if (kpResult.status === "fulfilled") {
                this.kp = kpResult.value;
            }
            if (alertsResult.status === "fulfilled") {
                this.alerts = alertsResult.value;
            }

            const bothFailed = kpResult.status === "rejected" && alertsResult.status === "rejected";
            if (bothFailed) {
                console.warn("SpaceWeatherStore: failed to load", kpResult.reason, alertsResult.reason);
                this.error = kpResult.reason;
            } else {
                this.error = null;
                this.updatedAt = Date.now();
            }
            this.isLoading = false;
        });
    }
}

export default SpaceWeatherStore;
