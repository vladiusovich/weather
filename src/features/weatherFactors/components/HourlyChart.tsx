import React, { useMemo } from "react";
import { useTheme } from "tamagui";
import UI from "@shared/components/ui";
import Charts from "@shared/components/charts";
import { DataSet } from "@shared/components/charts/d3/lineChart/types";
import useChartTheme from "@features/healthStatistic/components/useChartTheme";
import { HourlyPoint } from "../utils/hourly.utils";

type Props = {
    title: string;
    hint: string;
    /** Values already in display units */
    points: HourlyPoint[];
    now: number;
    /** Theme token name of the line, e.g. "chartPressure" */
    colorToken: string;
    /** Extra room above and below the line, in display units */
    yMargin?: number;
};

/** An hourly weather series with a vertical "now" line */
const HourlyChart: React.FC<Props> = ({ title, hint, points, now, colorToken, yMargin = 2 }) => {
    const chartTheme = useChartTheme();
    const theme = useTheme();
    const lineColor = (theme as Record<string, { val?: unknown } | undefined>)[colorToken]?.val as string;
    const nowColor = theme.color9?.val as string;

    const { sets, yDomain, xDomain } = useMemo(() => {
        const values = points.map(p => p.value);
        const min = Math.floor(Math.min(...values) - yMargin);
        const max = Math.ceil(Math.max(...values) + yMargin);

        const result: DataSet[] = [{
            id: "series",
            data: points.map(p => ({ x: new Date(p.time), y: p.value })),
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
    }, [points, now, yMargin, lineColor, nowColor]);

    return (
        <UI.Paper gap="$3">
            <UI.YStack gap="$1">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{title}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$2" opacity={0.7}>{hint}</UI.Typo.Text>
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

export default HourlyChart;
