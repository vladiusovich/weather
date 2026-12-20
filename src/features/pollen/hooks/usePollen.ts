import { useMemo } from "react";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { toPollenSeries } from "@utils/openMeteoSeries.helper";
import { hasPollenData } from "@domain/factors/pollen";
import { activePollenTypes, calcPollenOutlook } from "../utils/pollen.utils";

/**
 * Hourly pollen of the weather screen's location (48 h back, 72 h ahead), today's and tomorrow's pollen
 * and the types worth a chart. Call inside an observer component.
 */
const usePollen = () => {
    const { appStore } = useAppContext();
    const { airQualityStore } = appStore.weather;
    const now = useNow(60_000);
    const hourly = airQualityStore.data?.hourly;

    const series = useMemo(() => toPollenSeries(hourly?.time ?? [], hourly?.pollen), [hourly]);

    const activeTypes = useMemo(() => activePollenTypes(series), [series]);

    // recalculate only when data or the day changes
    const dayKey = now.startOf("day").valueOf();
    const outlook = useMemo(
        () => calcPollenOutlook(series, now),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [series, dayKey],
    );

    return {
        series,
        /** False outside the European pollen forecast or before the data has loaded */
        hasData: hasPollenData(series),
        activeTypes,
        outlook,
        now,
        hasLoaded: airQualityStore.data !== null,
        isLoading: airQualityStore.isLoading,
        error: airQualityStore.error,
        retry: () => airQualityStore.retry(),
    };
};

export default usePollen;
