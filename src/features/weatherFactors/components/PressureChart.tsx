import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "tamagui";
import UI from "@shared/components/ui";
import Charts from "@shared/components/charts";
import { DataSet } from "@shared/components/charts/d3/lineChart/types";
import useChartTheme from "@features/healthStatistic/components/useChartTheme";
import { PressurePoint } from "../utils/pressure.utils";
import { convertPressure, PressureUnit } from "../utils/pressureUnits";

type Props = {
    points: PressurePoint[];
    now: number;
    unit: PressureUnit;
};

/** Extra room above and below the line, in display units */
const Y_MARGIN = 2;

/** Hourly pressure in display units with a vertical "now" line */
const PressureChart: React.FC<Props> = ({ points, now, unit }) => {
    const { t } = useTranslation();
    const chartTheme = useChartTheme();
    const theme = useTheme();
    const lineColor = theme.chartPressure?.val as string;
    const nowColor = theme.color9?.val as string;

    const { sets, yDomain, xDomain } = useMemo(() => {
        const values = points.map(p => convertPressure(p.pressure, unit));
        const min = Math.floor(Math.min(...values) - Y_MARGIN);
        const max = Math.ceil(Math.max(...values) + Y_MARGIN);

        const result: DataSet[] = [{
            id: "pressure",
            data: points.map((p, i) => ({ x: new Date(p.time), y: values[i] })),
            color: lineColor,
            strokeWidth: 2,
        }];

        const first = points[0]?.time;
        const last = points[points.length - 1]?.time;
        if (first !== undefined && now >= first && now <= last) {
            result.push({
                id: "now",
                data: [{ x: new Date(now), y: min }, { x: new Date(now), y: max }],
                color: nowColor,
            });
        }

        return {
            sets: result,
            yDomain: [min, max] as [number, number],
            xDomain: [new Date(first ?? now), new Date(last ?? now)] as [Date, Date],
        };
    }, [points, now, unit, lineColor, nowColor]);

    return (
        <UI.Paper gap="$3">
            <UI.YStack gap="$1">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.pressure.chart")}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.pressure.chartHint")}</UI.Typo.Text>
            </UI.YStack>
            <Charts.LineChart
                height={200}
                dataSet={sets}
                xKind="time"
                xDomain={xDomain}
                yDomains={{ y0: yDomain }}
                padding={{ left: 32 }}
                theme={chartTheme}
            />
        </UI.Paper>
    );
};

export default PressureChart;
