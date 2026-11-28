import { useCallback, useEffect, useMemo, useRef } from "react";
import { Gesture } from "react-native-gesture-handler";
import { runOnJS, useSharedValue } from "react-native-reanimated";
import { ZoomPanState } from "../types";

type UseChartGesturesProps = {
    zoomPanState: ZoomPanState;
    setZoomPanState: (state: ZoomPanState | ((prev: ZoomPanState) => ZoomPanState)) => void;
    minScale: number;
    maxScale: number;
    enabled?: boolean;
};

type PendingUpdate = Partial<ZoomPanState>;

export const useChartGestures = ({
    zoomPanState,
    setZoomPanState,
    minScale,
    maxScale,
    enabled = true,
}: UseChartGesturesProps) => {
    // Mirror of the current React state on the UI thread, so the gesture
    // does not depend on zoomPanState and is not recreated on every render
    const currentTranslateX = useSharedValue(zoomPanState.translateX);
    const currentTranslateY = useSharedValue(zoomPanState.translateY);
    const currentScale = useSharedValue(zoomPanState.scale);

    const startTranslateX = useSharedValue(0);
    const startTranslateY = useSharedValue(0);
    const startScale = useSharedValue(1);

    // Keep the mirror in sync when state changes outside of gestures (zoom buttons, reset)
    useEffect(() => {
        currentTranslateX.value = zoomPanState.translateX;
        currentTranslateY.value = zoomPanState.translateY;
        currentScale.value = zoomPanState.scale;
    }, [zoomPanState, currentTranslateX, currentTranslateY, currentScale]);

    // Gesture events arrive faster than React can render. Collect them and
    // commit at most one state update per frame.
    const pendingRef = useRef<PendingUpdate | null>(null);
    const frameRef = useRef<number | null>(null);

    const flush = useCallback(() => {
        frameRef.current = null;
        const pending = pendingRef.current;
        pendingRef.current = null;
        if (pending) {
            setZoomPanState(prev => ({ ...prev, ...pending }));
        }
    }, [setZoomPanState]);

    const scheduleUpdate = useCallback((update: PendingUpdate) => {
        pendingRef.current = { ...pendingRef.current, ...update };
        if (frameRef.current === null) {
            frameRef.current = requestAnimationFrame(flush);
        }
    }, [flush]);

    useEffect(() => () => {
        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
        }
    }, []);

    return useMemo(() => {
        const panGesture = Gesture.Pan()
            .enabled(enabled)
            .onStart(() => {
                startTranslateX.value = currentTranslateX.value;
                startTranslateY.value = currentTranslateY.value;
            })
            .onUpdate((event) => {
                const translateX = startTranslateX.value + event.translationX;
                const translateY = startTranslateY.value + event.translationY;
                currentTranslateX.value = translateX;
                currentTranslateY.value = translateY;
                runOnJS(scheduleUpdate)({ translateX, translateY });
            });

        const pinchGesture = Gesture.Pinch()
            .enabled(enabled)
            .onStart(() => {
                startScale.value = currentScale.value;
            })
            .onUpdate((event) => {
                const scale = Math.max(minScale, Math.min(maxScale, startScale.value * event.scale));
                currentScale.value = scale;
                runOnJS(scheduleUpdate)({ scale });
            });

        // Allow simultaneous pan and pinch
        return Gesture.Simultaneous(panGesture, pinchGesture);
    }, [
        enabled,
        minScale,
        maxScale,
        scheduleUpdate,
        currentTranslateX,
        currentTranslateY,
        currentScale,
        startTranslateX,
        startTranslateY,
        startScale,
    ]);
};
