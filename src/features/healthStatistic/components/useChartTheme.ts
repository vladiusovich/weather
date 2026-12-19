import { useMemo } from "react";
import { useTheme } from "tamagui";
import { ChartTheme } from "@shared/components/charts/d3/lineChart/types";

/** Maps the current app theme onto chart colors, so axes and grid read on light and dark backgrounds */
const useChartTheme = (): Partial<ChartTheme> => {
    const theme = useTheme();
    const axisColor = theme.textFaint?.val;
    const gridColor = theme["border-color"]?.val;
    const labelColor = theme.textSecondary?.val;

    return useMemo(() => ({ axisColor, gridColor, labelColor }), [axisColor, gridColor, labelColor]);
};

export default useChartTheme;

export interface ChartColors {
    pain: string;
    kp: string;
}

/** Series colors from the theme tokens chartPain and chartKp; SVG needs raw values, not tokens */
export const useChartColors = (): ChartColors => {
    const theme = useTheme();
    const pain = theme.chartPain?.val as string;
    const kp = theme.chartKp?.val as string;

    return useMemo(() => ({ pain, kp }), [pain, kp]);
};
