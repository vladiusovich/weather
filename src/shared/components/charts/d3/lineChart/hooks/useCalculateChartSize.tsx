import { useState } from "react";
import { LayoutRectangle } from "react-native";

export const useCalculateChartSize = () => {
    const [chartWidth, setChartWidth] = useState(0);
    const [isReady, setIsReady] = useState(false);

    return {
        onLayout: (layout: LayoutRectangle) => {
            // layout.width is already the content width: the parent's padding is not included
            setChartWidth(layout.width);
            setIsReady(true);
        },
        chartWidth,
        isReady
    };
};

export default useCalculateChartSize;
