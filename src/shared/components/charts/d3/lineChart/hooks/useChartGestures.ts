import { useEffect, useMemo } from "react";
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

/**
 * Gesture events arrive faster than React can render. Collects them and
 * commits at most one merged update per frame.
 */
const createFrameBatcher = (commit: (update: PendingUpdate) => void) => {
    let pending: PendingUpdate | null = null;
    let frame: number | null = null;

    const flush = () => {
        frame = null;
        const update = pending;
        pending = null;
        if (update) commit(update);
    };

    return {
        schedule: (update: PendingUpdate) => {
            pending = { ...pending, ...update };
            if (frame === null) {
                frame = requestAnimationFrame(flush);
            }
        },
        cancel: () => {
            if (frame !== null) cancelAnimationFrame(frame);
            frame = null;
            pending = null;
        },
    };
};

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
        currentTranslateX.set(zoomPanState.translateX);
        currentTranslateY.set(zoomPanState.translateY);
        currentScale.set(zoomPanState.scale);
    }, [zoomPanState, currentTranslateX, currentTranslateY, currentScale]);

    const batcher = useMemo(
        () => createFrameBatcher(update => setZoomPanState(prev => ({ ...prev, ...update }))),
        [setZoomPanState],
    );

    useEffect(() => () => batcher.cancel(), [batcher]);

    // Plain function reference: the worklets below pass it to runOnJS
    const scheduleUpdate = batcher.schedule;

    return useMemo(() => {
        const panGesture = Gesture.Pan()
            .enabled(enabled)
            .onStart(() => {
                startTranslateX.set(currentTranslateX.get());
                startTranslateY.set(currentTranslateY.get());
            })
            .onUpdate((event) => {
                const translateX = startTranslateX.get() + event.translationX;
                const translateY = startTranslateY.get() + event.translationY;
                currentTranslateX.set(translateX);
                currentTranslateY.set(translateY);
                runOnJS(scheduleUpdate)({ translateX, translateY });
            });

        const pinchGesture = Gesture.Pinch()
            .enabled(enabled)
            .onStart(() => {
                startScale.set(currentScale.get());
            })
            .onUpdate((event) => {
                const scale = Math.max(minScale, Math.min(maxScale, startScale.get() * event.scale));
                currentScale.set(scale);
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
