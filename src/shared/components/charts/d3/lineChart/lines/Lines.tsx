import React, { useId } from "react";
import { ClipPath, Defs, G, Rect } from "react-native-svg";
import { Line } from "./Line";
import { DataSet } from "../types";
import useChart from "../context/useChart";

export const Lines: React.FC<{ dataSet: DataSet[] }> = ({ dataSet }) => {
    const { innerW, innerH } = useChart();
    const clipId = `lines-clip-${useId().replace(/:/g, "")}`;

    return (
        <>
            {/* Do not draw the parts of lines that are panned/zoomed out of the plot area */}
            <Defs>
                <ClipPath id={clipId}>
                    <Rect x={0} y={0} width={innerW} height={innerH} />
                </ClipPath>
            </Defs>
            <G clipPath={`url(#${clipId})`}>
                {dataSet.map((s, i) => (
                    <Line key={s.id ?? `line-${i}`} {...s} />
                ))}
            </G>
        </>
    );
};
