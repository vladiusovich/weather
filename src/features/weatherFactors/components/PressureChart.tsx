import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PressurePoint } from "../utils/pressure.utils";
import { convertPressure, PressureUnit } from "../utils/pressureUnits";
import HourlyChart from "./HourlyChart";

type Props = {
    points: PressurePoint[];
    now: number;
    unit: PressureUnit;
};

/** Hourly pressure in display units with a vertical "now" line */
const PressureChart: React.FC<Props> = ({ points, now, unit }) => {
    const { t } = useTranslation();
    const values = useMemo(
        () => points.map(p => ({ time: p.time, value: convertPressure(p.pressure, unit) })),
        [points, unit],
    );

    return (
        <HourlyChart
            title={t("meteo.pressure.chart")}
            hint={t("meteo.pressure.chartHint")}
            points={values}
            now={now}
            colorToken="chartPressure"
        />
    );
};

export default PressureChart;
