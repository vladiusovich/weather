import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { findCurrentPoint } from "@domain/factors/hourlySeries";
import { toHourlyPoints } from "@utils/openMeteoSeries.helper";
import { calcPressureOutlook } from "../utils/pressure.utils";
import { getPressureUnit } from "@utils/pressureUnits.helper";

/**
 * Hourly sea-level pressure of the weather screen's location (48 h back, 72 h ahead),
 * the current value and today's and tomorrow's changes. Call inside an observer component.
 */
const usePressure = () => {
    const { i18n } = useTranslation();
    const { appStore } = useAppContext();
    const now = useNow(60_000);
    const hourly = appStore.weather.weatherData.data?.hourly;

    const points = useMemo(
        () => toHourlyPoints(hourly?.time ?? [], hourly?.pressureMsl ?? []),
        [hourly],
    );

    // recalculate only when data or the hour changes
    const hourKey = now.startOf("hour").valueOf();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const outlook = useMemo(() => calcPressureOutlook(points, now), [points, hourKey]);

    return {
        points,
        current: findCurrentPoint(points, now.valueOf()),
        outlook,
        unit: getPressureUnit(i18n.language),
        now,
    };
};

export default usePressure;
