import { computed, makeObservable, observable, runInAction } from "mobx";
import WeatherSettingsStore from "./WeatherSettingsStore";
import OpenMeteoService from "@services/weather/openMeteoService";
import { LocationCoords } from "@appTypes/LocationCoords";
import { getNow, isSameHour, formatSecondsToTime } from "@utils/datetime.helper";
import { MeteoData } from "@services/weather/types/models/MeteoData";

type ConstructorArgsType = {
    weatherSettings: WeatherSettingsStore;
    openMeteoService: OpenMeteoService;
};

/** How many upcoming hours the hourly forecast shows */
const HOURLY_FORECAST_LIMIT = 24;

class WeatherDataStore {
    public data: MeteoData | null = null;
    public isLoading: boolean = false;
    /** Error of the last load; the earlier forecast is kept */
    public error: unknown = null;
    /** Epoch ms of the last successful load */
    public updatedAt: number | null = null;

    private requestId: number = 0;

    constructor(protected args: ConstructorArgsType) {
        makeObservable(this, {
            data: observable,
            isLoading: observable,
            error: observable,
            updatedAt: observable,
            current: computed,
            daily: computed,
            hourly: computed,
        });
    }

    /** Never throws: a failure lands in `error` */
    async fetch(location: LocationCoords): Promise<void> {
        const requestId = ++this.requestId;
        runInAction(() => {
            this.isLoading = true;
        });

        try {
            const weather = await this.args.openMeteoService.fetch({
                ...location,
                timezone: "GMT",
            });
            // must not replace the earlier forecast with nothing
            if (!weather) throw new Error("Empty weather response");
            if (requestId !== this.requestId) return;

            runInAction(() => {
                this.data = weather;
                this.updatedAt = Date.now();
                this.error = null;
                this.isLoading = false;
            });
        } catch (error) {
            // a newer fetch has started; let it own the state
            if (requestId !== this.requestId) return;

            console.warn("WeatherDataStore: failed to load", error);
            runInAction(() => {
                this.error = error;
                this.isLoading = false;
            });
        }
    }

    public get current() {
        return this.data?.current;
    }

    public get daily() {
        const daily = this.data?.daily;
        const time = daily?.time ?? [];

        return time.map((t: string, index: number) => ({
            time: t,
            temperature2mMax: daily!.temperature2mMax[index],
            temperature2mMin: daily!.temperature2mMin[index],
            weatherCode: daily!.weatherCode[index],
            precipitationProbabilityMean:
                daily!.precipitationProbabilityMean[index],
            sunrise: daily?.sunrise![index],
            sunset: daily?.sunset![index],
            daylightDuration: formatSecondsToTime(daily?.daylightDuration![index] ?? 0),
        }));
    }

    public get hourly() {
        const hourly = this.data?.hourly;
        const time = hourly?.time ?? [];

        const now = getNow();
        const currentIndex = Math.max(0, time.findIndex(t => isSameHour(now, t)));
        const actualTime = time.slice(currentIndex, currentIndex + HOURLY_FORECAST_LIMIT);
        return actualTime.map((t: string, offset: number) => {
            const index = currentIndex + offset;
            return {
                time: t,
                temperature2m: hourly!.temperature2m[index],
                relativeHumidity2m: hourly!.relativeHumidity2m[index],
                weatherCode: hourly!.weatherCode[index],
                apparentTemperature: hourly!.apparentTemperature[index],
                precipitationProbability: hourly!.precipitationProbability[index],
                pressureMsl: hourly!.pressureMsl[index],
                surfacePressure: hourly!.surfacePressure[index],
                windSpeed10m: hourly!.windSpeed10m[index],
                windDirection10m: hourly!.windDirection10m[index],
            };
        });
    }
}

export default WeatherDataStore;
