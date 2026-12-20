import { useMemo } from "react";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { toHourlyPoints } from "@utils/openMeteoSeries.helper";
import { calcCurrentHumidity, calcHumidityOutlook } from "../utils/humidity.utils";

/**
 * Hourly relative humidity, dew point and air temperature (2 m) of the weather screen's location
 * (48 h back, 72 h ahead), the current hour and today's and tomorrow's mugginess.
 * Call inside an observer component.
 */
const useHumidity = () => {
    const { appStore } = useAppContext();
    const now = useNow(60_000);
    const hourly = appStore.weather.weatherData.data?.hourly;

    const series = useMemo(() => {
        const time = hourly?.time ?? [];
        return {
            humidity: toHourlyPoints(time, hourly?.relativeHumidity2m ?? []),
            dewPoint: toHourlyPoints(time, hourly?.dewPoint2m ?? []),
            temperature: toHourlyPoints(time, hourly?.temperature2m ?? []),
        };
    }, [hourly]);

    // recalculate only when data or the hour changes
    const hourKey = now.startOf("hour").valueOf();
    const outlook = useMemo(
        () => calcHumidityOutlook(series.humidity, series.dewPoint, now),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [series, hourKey],
    );

    return {
        ...series,
        current: calcCurrentHumidity(series, now.valueOf()),
        outlook,
        now,
    };
};

export default useHumidity;
