import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import HourlyChart from "@shared/components/weatherFactor/HourlyChart";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { zeroBasedDomain } from "@shared/components/weatherFactor/zeroBasedDomain";
import { PollenType } from "@domain/factors/pollenType";

type Props = {
    type: PollenType;
    points: HourlyPoint[];
    now: number;
};

/** Hourly pollen of one type, from 0 */
const PollenChart: React.FC<Props> = ({ type, points, now }) => {
    const { t } = useTranslation();
    const series = useMemo(() => [{ id: type, points, colorToken: "chartPollen" }], [type, points]);
    const yDomain = useMemo(() => zeroBasedDomain([points], 10), [points]);

    return (
        <HourlyChart
            title={t("meteo.pollen.chart", { type: t(`meteo.pollen.types.${type}`) })}
            hint={t("meteo.pressure.chartHint")}
            series={series}
            now={now}
            yDomain={yDomain}
        />
    );
};

export default PollenChart;
