import { useMemo } from "react";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { findCurrentPoint } from "@domain/factors/hourlySeries";
import { calcDayWind, selectUpcomingHours, toWindHours } from "../utils/wind.utils";

/**
 * Hourly wind at the weather screen's location from the current hour to the end of tomorrow,
 * the current hour, and today and tomorrow as whole days.
 * Call inside an observer component.
 */
const useWind = () => {
    const { appStore } = useAppContext();
    const now = useNow(60_000);
    const hourly = appStore.weather.weatherData.data?.hourly;

    const hours = useMemo(() => toWindHours(hourly?.time ?? [], {
        speed: hourly?.windSpeed10m ?? [],
        gust: hourly?.windGusts10m ?? [],
        direction: hourly?.windDirection10m ?? [],
    }), [hourly]);

    // recalculate only when data or the hour changes
    const hourKey = now.startOf("hour").valueOf();
    const outlook = useMemo(() => ({
        upcoming: selectUpcomingHours(hours, now),
        today: calcDayWind(hours, now),
        tomorrow: calcDayWind(hours, now.add(1, "day")),
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [hours, hourKey]);

    return {
        ...outlook,
        current: findCurrentPoint(hours, now.valueOf()),
        now,
    };
};

export default useWind;
