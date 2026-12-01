import React, { useState } from "react";
import { AccessibilityActionEvent, LayoutChangeEvent, View } from "react-native";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import { ColorTokens, getTokens, SizeTokens, styled, ThemeableStack, YStack, YStackProps } from "tamagui";

/**
 * Distance (px) the finger travels before the slider decides who owns the gesture:
 * horizontal → the slider, vertical → the parent ScrollView.
 */
const AXIS_LOCK = 8;

/** Extra vertical touch area: the thumb alone is a small target */
const HIT_SLOP = { top: 10, bottom: 10 };

export interface ExSliderProps extends Omit<YStackProps, "children" | "size" | "disabled"> {
    value?: number[];
    defaultValue?: number[];
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    size?: SizeTokens;
    /** Color of the filled part of the track */
    activeColor?: ColorTokens | string;
    onValueChange?: (value: number[]) => void;
    /** Fires once the finger is lifted (after a drag or a tap on the track) */
    onSlideEnd?: (value: number[]) => void;
}

// Same component names as the Tamagui Slider parts, so the same component themes apply
const Track = styled(YStack, {
    name: "Slider",
    position: "absolute",
    l: 0,
    r: 0,
    bg: "$background",
    rounded: 100_000,
    overflow: "hidden",
});

const TrackActive = styled(YStack, {
    name: "SliderActive",
    position: "absolute",
    l: 0,
    t: 0,
    b: 0,
    bg: "$background",
    rounded: 100_000,
});

const Thumb = styled(ThemeableStack, {
    name: "SliderThumb",
    position: "absolute",
    t: 0,
    borderWidth: 2,
    borderColor: "$borderColor",
    bg: "$background",

    variants: {
        dragging: {
            true: {
                bg: "$backgroundPress",
                borderColor: "$borderColorPress",
            },
        },
    } as const,
});

const getSizeTokenValue = (size: SizeTokens): number => {
    const tokens = getTokens({ prefixed: true }).size as Record<string, { val: unknown }>;
    return Number(tokens[size as string]?.val ?? 28);
};

/** Thumb is one size step below the slider size (as in the Tamagui Slider) */
const getThumbSize = (size: SizeTokens): number => {
    const tokens = getTokens({ prefixed: true }).size as Record<string, { val: unknown }>;
    const base = getSizeTokenValue(size);
    const sorted = [...new Set(Object.values(tokens).map(t => Number(t.val)))]
        .filter(v => Number.isFinite(v) && v > 0)
        .sort((a, b) => a - b);
    const index = sorted.indexOf(base);
    return index > 0 ? sorted[index - 1] : base;
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Single-thumb horizontal slider on react-native-gesture-handler.
 *
 * Unlike the Tamagui Slider (JS responder, grabs every touch immediately), the drag only starts
 * after a clear horizontal movement and gives up on a vertical one — so a vertical swipe
 * over the slider scrolls the screen instead of changing the value.
 */
const Slider: React.FC<ExSliderProps> = ({
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    size = "$2",
    activeColor,
    onValueChange,
    onSlideEnd,
    accessibilityLabel,
    ...frameProps
}) => {
    const [innerValue, setInnerValue] = useState(() => defaultValue?.[0] ?? min);
    const [width, setWidth] = useState(0);
    const [dragging, setDragging] = useState(false);

    const current = clamp(value?.[0] ?? innerValue, min, max);

    const thumbSize = getThumbSize(size);
    const trackHeight = Math.max(2, Math.round(getSizeTokenValue(size) / 6));

    // the thumb stays inside the track: its left edge travels from 0 to width - thumbSize
    const travel = Math.max(0, width - thumbSize);
    const ratio = max > min ? (current - min) / (max - min) : 0;
    const thumbLeft = ratio * travel;

    const snap = (raw: number) => {
        const stepped = Math.round((raw - min) / step) * step + min;
        // toFixed: drop float noise from fractional steps (0.1 + 0.2)
        return clamp(Number(stepped.toFixed(10)), min, max);
    };

    /** Returns the value the slider now holds */
    const setValue = (next: number) => {
        // a drag fires many events within the same step
        if (next === current) return current;
        if (value === undefined) setInnerValue(next);
        onValueChange?.([next]);
        return next;
    };

    const setFromX = (x: number) => {
        if (travel <= 0) return current;
        const pct = clamp((x - thumbSize / 2) / travel, 0, 1);
        return setValue(snap(min + pct * (max - min)));
    };

    // runOnJS: values are discrete steps, React state is fast enough and avoids worklet plumbing
    const pan = usePanGesture({
        runOnJS: true,
        disableReanimated: true,
        enabled: !disabled,
        hitSlop: HIT_SLOP,
        activeOffsetX: [-AXIS_LOCK, AXIS_LOCK],
        failOffsetY: [-AXIS_LOCK, AXIS_LOCK],
        onActivate: e => {
            setDragging(true);
            setFromX(e.x);
        },
        onUpdate: e => {
            setFromX(e.x);
        },
        onDeactivate: e => {
            if (!e.canceled) onSlideEnd?.([current]);
        },
        onFinalize: () => setDragging(false),
    });

    // a tap on the track jumps to that point — only on release, so the start of a scroll never changes the value
    const tap = useTapGesture({
        runOnJS: true,
        disableReanimated: true,
        enabled: !disabled,
        hitSlop: HIT_SLOP,
        maxDistance: AXIS_LOCK,
        onActivate: e => {
            onSlideEnd?.([setFromX(e.x)]);
        },
    });

    const gesture = useCompetingGestures(pan, tap);

    const onAccessibilityAction = (e: AccessibilityActionEvent) => {
        if (disabled) return;
        const delta = e.nativeEvent.actionName === "increment" ? step : -step;
        onSlideEnd?.([setValue(snap(current + delta))]);
    };

    return (
        <YStack {...frameProps}>
            <GestureDetector gesture={gesture}>
                <View
                    style={{ height: thumbSize, justifyContent: "center" }}
                    onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
                    accessible
                    accessibilityRole="adjustable"
                    accessibilityLabel={accessibilityLabel}
                    accessibilityState={{ disabled }}
                    accessibilityValue={{ min, max, now: current }}
                    accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
                    onAccessibilityAction={onAccessibilityAction}
                >
                    <Track height={trackHeight} t={(thumbSize - trackHeight) / 2}>
                        <TrackActive
                            width={thumbLeft + thumbSize / 2}
                            {...(activeColor ? { bg: activeColor as any } : {})}
                        />
                    </Track>
                    <Thumb
                        circular
                        width={thumbSize}
                        height={thumbSize}
                        l={thumbLeft}
                        dragging={dragging}
                        // hidden until measured, otherwise it flashes at the left edge
                        opacity={width > 0 ? 1 : 0}
                    />
                </View>
            </GestureDetector>
        </YStack>
    );
};

export default Slider;
