import React, { useState } from "react";
import { LayoutChangeEvent, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from "react-native-svg";
import { useTheme, useThemeName } from "tamagui";
import { Dayjs } from "dayjs";
import { dayFraction } from "../utils/solar.helpers";

type Props = {
    sunrise: Dayjs;
    sunset: Dayjs;
    now: Dayjs;
    height?: number;
};

const SUN_COLOR = "#FDB813";
const SAMPLES = 96;
/** Horizon position, fraction of the height */
const HORIZON = 0.6;
const PAD_TOP = 24;
const PAD_BOTTOM = 12;

/**
 * Sun elevation over a local day (00:00 → 24:00).
 *
 * Elevation is approximated by a shifted cosine with zero crossings
 * exactly at sunrise and sunset:
 *   e(h) = cos(2π(h − noon) / 24) − cos(π · daylight / 24)
 * so short winter days give a low hump, long summer days a high one.
 */
const SunArc: React.FC<Props> = ({ sunrise, sunset, now, height = 160 }) => {
    const theme = useTheme();
    const [width, setWidth] = useState(0);

    const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

    const isDark = useThemeName().startsWith("dark");
    const color = theme.color?.val ?? "#888";

    // dark: light-on-dark silhouette; light: warm daylight area over a pale gray night
    const palette = isDark
        // eslint-disable-next-line max-len
        ? { night: "#000", nightOpacity: 0.3, day: color, dayOpacity: 0.75, dim: color, dimOpacity: 0.35, horizon: color, horizonOpacity: 0.35 }
        : {
            night: theme["border-color"]?.val ?? "#ddd", nightOpacity: 0.6,
            day: SUN_COLOR, dayOpacity: 0.35,
            dim: theme.textFaint?.val ?? "#999", dimOpacity: 0.3,
            horizon: theme.textFaint?.val ?? "#999", horizonOpacity: 0.5,
        };

    const riseH = dayFraction(sunrise) * 24;
    const setH = dayFraction(sunset) * 24;
    const noon = (riseH + setH) / 2;
    const c = Math.cos((Math.PI * (setH - riseH)) / 24);

    const horizonY = height * HORIZON;
    // single scale so the curve fits both above and below the horizon
    const amp = Math.min(
        (horizonY - PAD_TOP) / Math.max(1 - c, 0.01),
        (height - PAD_BOTTOM - horizonY) / Math.max(1 + c, 0.01),
    );

    const elevation = (h: number) => Math.cos((2 * Math.PI * (h - noon)) / 24) - c;
    const yAt = (h: number) => horizonY - amp * elevation(h);
    const xAt = (h: number) => (h / 24) * width;

    let curve = "";
    for (let i = 0; i <= SAMPLES; i++) {
        const h = (24 * i) / SAMPLES;
        curve += `${i === 0 ? "M" : "L"} ${xAt(h).toFixed(1)} ${yAt(h).toFixed(1)} `;
    }
    const area = `${curve} L ${width} ${height} L 0 ${height} Z`;

    const nowH = dayFraction(now) * 24;
    const sun = { x: xAt(nowH), y: yAt(nowH) };
    const isDay = elevation(nowH) > 0;

    return (
        <View onLayout={onLayout} style={{ height }}>
            {width > 0 && (
                <Svg width={width} height={height}>
                    <Defs>
                        <ClipPath id="aboveHorizon">
                            <Rect x={0} y={0} width={width} height={horizonY} />
                        </ClipPath>
                        <ClipPath id="belowHorizon">
                            <Rect x={0} y={horizonY} width={width} height={height - horizonY} />
                        </ClipPath>
                    </Defs>

                    {/* night band under the horizon */}
                    <Rect x={0} y={horizonY} width={width} height={height - horizonY} fill={palette.night} opacity={palette.nightOpacity} />

                    {/* area under the curve: bright above the horizon, dim below */}
                    <G clipPath="url(#aboveHorizon)">
                        <Path d={area} fill={palette.day} opacity={palette.dayOpacity} />
                    </G>
                    <G clipPath="url(#belowHorizon)">
                        <Path d={area} fill={palette.dim} opacity={palette.dimOpacity} />
                    </G>

                    <Line
                        x1={0}
                        x2={width}
                        y1={horizonY}
                        y2={horizonY}
                        stroke={palette.horizon}
                        strokeOpacity={palette.horizonOpacity}
                        strokeWidth={isDark ? 4 : 2}
                    />

                    {/* current sun position */}
                    {isDay ? (
                        <>
                            <Circle cx={sun.x} cy={sun.y} r={14} fill={SUN_COLOR} opacity={0.3} />
                            <Circle cx={sun.x} cy={sun.y} r={8} fill={SUN_COLOR} />
                        </>
                    ) : (
                        <Circle cx={sun.x} cy={sun.y} r={6} fill={isDark ? color : palette.horizon} opacity={0.6} />
                    )}
                </Svg>
            )}
        </View>
    );
};

export default React.memo(SunArc);
