import { useMemo } from "react";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { toHourlyPoints, toPollenSeries } from "@utils/openMeteoSeries.helper";
import { calcWeatherLoad, WeatherLoadSources } from "../utils/weatherLoad.utils";

/**
 * Weather load of the weather screen's location for today and the next days: all rated factors as one level a day.
 * Call inside an observer component.
 */
const useWeatherLoad = () => {
    const { appStore } = useAppContext();
    const { weatherData, spaceWeatherStore, airQualityStore } = appStore.weather;
    const now = useNow(60_000);
    const hourly = weatherData.data?.hourly;
    const airHourly = airQualityStore.data?.hourly;
    const kp = spaceWeatherStore.kp;

    const sources = useMemo((): WeatherLoadSources => {
        const time = hourly?.time ?? [];
        return {
            pressure: toHourlyPoints(time, hourly?.pressureMsl ?? []),
            temperature: toHourlyPoints(time, hourly?.temperature2m ?? []),
            dewPoint: toHourlyPoints(time, hourly?.dewPoint2m ?? []),
            kp,
            air: airHourly
                ? {
                    aqi: toHourlyPoints(airHourly.time, airHourly.europeanAqi),
                    pollen: toPollenSeries(airHourly.time, airHourly.pollen),
                }
                : null,
        };
    }, [hourly, kp, airHourly]);

    // whole days are rated: recalculate only when data or the day changes
    const dayKey = now.startOf("day").valueOf();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const days = useMemo(() => calcWeatherLoad(sources, now), [sources, dayKey]);

    return {
        /** Today first */
        days,
        hasData: days.some(d => d.index.level !== null),
        /** The first load of a source is still going on: a level now could be too low */
        isLoading: (spaceWeatherStore.isLoading && !spaceWeatherStore.hasData)
            || (airQualityStore.isLoading && airQualityStore.data === null),
    };
};

export default useWeatherLoad;
