import { useMemo } from "react";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { findCurrentPoint } from "@domain/factors/hourlySeries";
import { toHourlyPoints } from "@utils/openMeteoSeries.helper";
import { calcTemperatureOutlook } from "../utils/temperature.utils";

/**
 * Hourly air temperature (2 m) of the weather screen's location (48 h back, 72 h ahead),
 * the current value and today's and tomorrow's day-to-day changes. Call inside an observer component.
 */
const useTemperature = () => {
    const { appStore } = useAppContext();
    const now = useNow(60_000);
    const hourly = appStore.weather.weatherData.data?.hourly;

    const points = useMemo(
        () => toHourlyPoints(hourly?.time ?? [], hourly?.temperature2m ?? []),
        [hourly],
    );

    // recalculate only when data or the hour changes
    const hourKey = now.startOf("hour").valueOf();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const outlook = useMemo(() => calcTemperatureOutlook(points, now), [points, hourKey]);

    return {
        points,
        current: findCurrentPoint(points, now.valueOf()),
        outlook,
        now,
    };
};

export default useTemperature;
