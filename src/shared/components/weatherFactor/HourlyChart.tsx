import React, { useMemo } from "react";
import { useTheme } from "tamagui";
import UI from "@shared/components/ui";
import Charts from "@shared/components/charts";
import { DataSet } from "@shared/components/charts/d3/lineChart/types";
import useChartTheme from "@features/healthStatistic/components/useChartTheme";
import Legend from "@features/healthStatistic/components/Legend";
import { HourlyPoint } from "@domain/factors/hourlySeries";

export type HourlySeries = {
    id: string;
    /** Values already in display units */
    points: HourlyPoint[];
    /** Theme token name of the line, e.g. "chartPressure" */
    colorToken: string;
    /** Legend text; needed when the chart has more than one series */
    label?: string;
};

type Props = {
    title: string;
    hint: string;
    /** One or more series in the same unit: they share one Y axis */
    series: HourlySeries[];
    now: number;
    /** Extra room above and below the lines, in display units */
    yMargin?: number;
    /** Fixed Y range (e.g. 0–100 for percent); otherwise the values' range plus `yMargin` */
    yDomain?: [number, number];
};

/** Hourly weather series with a vertical "now" line, and a legend when there are several series */
const HourlyChart: React.FC<Props> = ({ title, hint, series, now, yMargin = 2, yDomain: fixedYDomain }) => {
    const chartTheme = useChartTheme();
    const theme = useTheme();
    const tokens = theme as Record<string, { val?: unknown } | undefined>;
    const nowColor = theme.textFaint?.val as string;
    // SVG needs raw colors, not tokens
    const colors = series.map(s => tokens[s.colorToken]?.val as string);
    const colorsKey = colors.join();

    // `series` and `yDomain` should be stable (memoized or constant), or the chart is rebuilt on every render
    const chart = useMemo(() => {
        const all = series.flatMap(s => s.points);
        if (!all.length) return null;

        const values = all.map(p => p.value);
        const times = all.map(p => p.time);
        const [min, max] = fixedYDomain
            ?? [Math.floor(Math.min(...values) - yMargin), Math.ceil(Math.max(...values) + yMargin)];
        const first = Math.min(...times);
        const last = Math.max(...times);

        const sets: DataSet[] = series.map((s, i) => ({
            id: s.id,
            data: s.points.map(p => ({ x: new Date(p.time), y: p.value })),
            color: colors[i],
            strokeWidth: 2,
        }));

        if (now >= first && now <= last) {
            sets.push({
                id: "now",
                data: [{ x: new Date(now), y: min }, { x: new Date(now), y: max }],
                color: nowColor,
            });
        }

        return {
            sets,
            yDomain: [min, max] as [number, number],
            xDomain: [new Date(first), new Date(last)] as [Date, Date],
        };
    // `colors` is a new array on every render, `colorsKey` follows its content
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [series, colorsKey, now, yMargin, fixedYDomain, nowColor]);

    const legend = series.flatMap((s, i) => (s.label ? [{ label: s.label, color: colors[i] }] : []));

    return (
        <UI.Paper gap="3">
            <UI.YStack gap="1">
                <UI.Typo.Text fontSize="2" fontWeight="600">{title}</UI.Typo.Text>
                <UI.Typo.Text fontSize="1" opacity={0.7}>{hint}</UI.Typo.Text>
            </UI.YStack>

            {chart && (
                <Charts.LineChart
                    height={200}
                    dataSet={chart.sets}
                    xKind="time"
                    xDomain={chart.xDomain}
                    yDomains={{ y0: chart.yDomain }}
                    padding={{ left: 32 }}
                    theme={chartTheme}
                />
            )}

            {legend.length > 1 && <Legend items={legend} />}
        </UI.Paper>
    );
};

export default HourlyChart;
