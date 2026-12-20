import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { convertPressure, PressureUnit } from "@utils/pressureUnits.helper";
import HourlyChart from "@shared/components/weatherFactor/HourlyChart";

type Props = {
    points: HourlyPoint[];
    now: number;
    unit: PressureUnit;
};

/** Hourly pressure in display units with a vertical "now" line */
const PressureChart: React.FC<Props> = ({ points, now, unit }) => {
    const { t } = useTranslation();
    const series = useMemo(() => [{
        id: "pressure",
        points: points.map(p => ({ time: p.time, value: convertPressure(p.value, unit) })),
        colorToken: "chartPressure",
    }], [points, unit]);

    return (
        <HourlyChart
            title={t("meteo.pressure.chart")}
            hint={t("meteo.pressure.chartHint")}
            series={series}
            now={now}
        />
    );
};

export default PressureChart;
