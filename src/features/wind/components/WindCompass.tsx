import React, { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "tamagui";
import Svg, { Path } from "react-native-svg";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import UI from "@shared/components/ui";
import { CompassPoint, toBlowingTo } from "@utils/wind.helper";
import { turnTo } from "../utils/compass.utils";

type Props = {
    /** Direction the wind blows from, degrees; null hides the arrow (calm) */
    from: number | null;
    /** The same in words, for screen readers */
    label: string;
};

/** Side of the drawing; the paths below are in view box units, 200 × 200 */
const DIAL_SIZE = 144;
const TURN_DURATION_MS = 400;

/** Four arcs of a circle with a gap at each cardinal point */
const RING_PATH = [0, 90, 180, 270].map((start) => {
    const point = (degrees: number) => {
        const angle = (degrees * Math.PI) / 180;
        return `${(100 + 94 * Math.sin(angle)).toFixed(2)} ${(100 - 94 * Math.cos(angle)).toFixed(2)}`;
    };
    return `M${point(start + 3)}A94 94 0 0 1 ${point(start + 87)}`;
}).join("");

/** Points up; its three corners are equally far from the center, so it turns around its own middle */
const ARROW_PATH = "M100 33L147 146L100 121L53 146Z";

const Arrow: React.FC<{ from: number }> = ({ from }) => {
    const color = useTheme().accentIcon?.val as string;
    const target = toBlowingTo(from);
    const angle = useRef(target);
    const rotation = useSharedValue(target);

    useEffect(() => {
        angle.current = turnTo(angle.current, target);
        // follows the system "reduce motion" setting by default
        rotation.value = withTiming(angle.current, { duration: TURN_DURATION_MS });
    }, [target, rotation]);

    const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

    return (
        <Animated.View style={[StyleSheet.absoluteFill, style]}>
            <Svg width="100%" height="100%" viewBox="0 0 200 200">
                <Path d={ARROW_PATH} fill={color} stroke={color} strokeWidth={6} strokeLinejoin="round" />
            </Svg>
        </Animated.View>
    );
};

/**
 * Compass with north always up; the arrow points where the wind blows.
 *        N
 *      ╭─ ─╮
 *    W   ➤   E
 *      ╰─ ─╯
 *        S
 */
const WindCompass: React.FC<Props> = ({ from, label }) => {
    const { t } = useTranslation();
    const ringColor = useTheme().color?.val as string;

    const letter = (point: CompassPoint) => (
        <UI.Typo.Text
            w="6"
            text="center"
            fontSize="4"
            fontWeight={point === "n" ? "700" : "500"}
            color={point === "n" ? "color" : "textMuted"}
        >
            {t(`meteo.wind.points.${point}`)}
        </UI.Typo.Text>
    );

    return (
        <UI.YStack gap="0-5" items="center" accessible accessibilityRole="image" accessibilityLabel={label}>
            {letter("n")}
            <UI.XStack gap="1" items="center">
                {letter("w")}
                <UI.View w={DIAL_SIZE} h={DIAL_SIZE}>
                    <Svg width="100%" height="100%" viewBox="0 0 200 200">
                        <Path d={RING_PATH} fill="none" stroke={ringColor} strokeWidth={8} />
                    </Svg>
                    {from !== null && <Arrow from={from} />}
                </UI.View>
                {letter("e")}
            </UI.XStack>
            {letter("s")}
        </UI.YStack>
    );
};

export default WindCompass;
