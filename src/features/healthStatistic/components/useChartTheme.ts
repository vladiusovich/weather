import { useMemo } from "react";
import { useTheme } from "tamagui";
import { ChartTheme } from "src/shared/components/charts/d3/lineChart/types";

/** Maps the current app theme onto chart colors, so axes and grid read on light and dark backgrounds */
const useChartTheme = (): Partial<ChartTheme> => {
    const theme = useTheme();
    const axisColor = theme.color8?.val;
    const gridColor = theme.color5?.val;
    const labelColor = theme.color11?.val;

    return useMemo(() => ({ axisColor, gridColor, labelColor }), [axisColor, gridColor, labelColor]);
};

export default useChartTheme;
