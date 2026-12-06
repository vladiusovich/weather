import { useCallback, useEffect, useState } from "react";
import useAppContext from "@hooks/useAppContext";
import useRefreshController from "@hooks/useRefreshController";
import { LocationCoords } from "@appTypes/LocationCoords";

export const useWeatherData = (location: LocationCoords | null) => {
    const { appStore } = useAppContext();
    const { weatherData, spaceWeatherStore, airQualityStore } = appStore.weather;
    // Location the last initial fetch finished for; a different one means a fetch is in flight
    const [fetchedFor, setFetchedFor] = useState<LocationCoords | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Fetches weather, geomagnetic and air quality data; resolves to the error to show (null on success)
    const loadWeather = useCallback(async (coords: LocationCoords) => {
        const [weatherResult] = await Promise.allSettled([
            weatherData.fetch(coords),
            // these never reject and keep their own errors, so they do not count towards the screen error
            spaceWeatherStore.fetch(),
            airQualityStore.fetch(coords),
        ]);

        if (weatherResult.status === "rejected") {
            console.error("Weather fetch error:", weatherResult.reason);
            return "Cant get data";
        }
        return null;
    }, [weatherData, spaceWeatherStore, airQualityStore]);

    // Pull-to-refresh
    const fetchWeather = useCallback(async () => {
        if (!location) return;
        setError(await loadWeather(location));
    }, [location, loadWeather]);

    useEffect(() => {
        if (!location) return;

        loadWeather(location).then((loadError) => {
            setError(loadError);
            setFetchedFor(location);
        });
    }, [location, loadWeather]);

    const isFetching = !location || fetchedFor !== location;

    const { refreshing, handleRefresh } = useRefreshController(fetchWeather);

    return {
        // Keep showing cached data while refetching
        isLoading: isFetching && !weatherData.current,
        refreshing,
        handleRefresh,
        error,
    };
};
