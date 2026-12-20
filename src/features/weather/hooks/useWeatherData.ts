import { useCallback, useEffect } from "react";
import useAppContext from "@hooks/useAppContext";
import useRefreshController from "@hooks/useRefreshController";
import { LocationCoords } from "@appTypes/LocationCoords";

/** "error" only while there is nothing to show: a forecast loaded earlier stays "ready" after a failed refresh */
export type WeatherStatus = "loading" | "error" | "ready";

/** Loads everything the weather screen shows. Reads a store: the caller must be an `observer` */
export const useWeatherData = (location: LocationCoords | null) => {
    const { appStore } = useAppContext();
    const { weatherData, spaceWeatherStore, airQualityStore } = appStore.weather;

    // the stores never reject and keep their own errors
    const loadWeather = useCallback(async () => {
        if (!location) return;

        await Promise.all([
            weatherData.fetch(location),
            spaceWeatherStore.fetch(),
            airQualityStore.fetch(location),
        ]);
    }, [location, weatherData, spaceWeatherStore, airQualityStore]);

    useEffect(() => {
        loadWeather();
    }, [loadWeather]);

    const { refreshing, handleRefresh } = useRefreshController(loadWeather);

    const getStatus = (): WeatherStatus => {
        if (weatherData.data) return "ready";
        return weatherData.error ? "error" : "loading";
    };

    return {
        status: getStatus(),
        refreshing,
        handleRefresh,
    };
};
