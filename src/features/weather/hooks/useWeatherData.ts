import { useCallback, useEffect, useState } from "react";
import useAppContext from "@hooks/useAppContext";
import useRefreshController from "@hooks/useRefreshController";
import { LocationCoords } from "@appTypes/LocationCoords";

export const useWeatherData = (location: LocationCoords | null) => {
    const { weatherData, geoMagneticStore } = useAppContext().appStore.weather;
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchWeather = useCallback(async () => {
        if (!location) return;

        setError(null);

        const results = await Promise.allSettled([
            weatherData.fetch(location),
            geoMagneticStore.fetch(),
        ]);

        if (results.every((result) => result.status === "rejected")) {
            console.error("Weather fetch error:", results);
            setError("Cant get data");
        }
    }, [location, weatherData, geoMagneticStore]);

    useEffect(() => {
        if (!location) return;

        setIsFetching(true);
        fetchWeather().finally(() => setIsFetching(false));
    }, [location, fetchWeather]);

    const { refreshing, handleRefresh } = useRefreshController(fetchWeather);

    return {
        // Keep showing cached data while refetching
        isLoading: isFetching && !weatherData.current,
        refreshing,
        handleRefresh,
        error,
    };
};
