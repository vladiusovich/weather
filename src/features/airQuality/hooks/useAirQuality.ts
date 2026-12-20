import { useMemo } from "react";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { toHourlyPoints } from "@utils/openMeteoSeries.helper";
import { AIR_POLLUTANTS, AirPollutant } from "@domain/factors/airPollutant";
import { AirQualitySeries, calcAirQualityOutlook, calcCurrentAirQuality } from "../utils/airQuality.utils";

/**
 * Hourly European AQI and pollutants of the weather screen's location (48 h back, 72 h ahead),
 * the current hour and today's and tomorrow's air quality. Call inside an observer component.
 */
const useAirQuality = () => {
    const { appStore } = useAppContext();
    const { airQualityStore } = appStore.weather;
    const now = useNow(60_000);
    const hourly = airQualityStore.data?.hourly;

    const series = useMemo((): AirQualitySeries => {
        const time = hourly?.time ?? [];
        const byPollutant = (values?: Record<AirPollutant, (number | null)[]>) => Object.fromEntries(
            AIR_POLLUTANTS.map(p => [p, toHourlyPoints(time, values?.[p] ?? [])]),
        ) as Record<AirPollutant, HourlyPoint[]>;

        return {
            aqi: toHourlyPoints(time, hourly?.europeanAqi ?? []),
            pollutantAqi: byPollutant(hourly?.pollutantAqi),
            concentration: byPollutant(hourly?.concentration),
        };
    }, [hourly]);

    // recalculate only when data or the hour changes
    const hourKey = now.startOf("hour").valueOf();
    const outlook = useMemo(
        () => calcAirQualityOutlook(series, now),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [series, hourKey],
    );

    return {
        series,
        current: calcCurrentAirQuality(series, now.valueOf()),
        outlook,
        now,
        isLoading: airQualityStore.isLoading,
        error: airQualityStore.error,
        retry: () => airQualityStore.retry(),
    };
};

export default useAirQuality;
