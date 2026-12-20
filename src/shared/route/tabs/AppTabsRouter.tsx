import { Tabs } from "expo-router";
import React, { ComponentRef, RefObject, useCallback, useState } from "react";
import { View } from "react-native";
import { BlurTargetView } from "expo-blur";
import AppTabs from "./appTabs/AppTabs";
import { useTheme } from "tamagui";
import useHeaderOptions, { SettingsHeaderButton } from "../useHeaderOptions";

export type AppTabsRouterProps = {
    children: React.ReactNode;
}

type BlurTarget = RefObject<ComponentRef<typeof View> | null>;

const NO_TARGET: BlurTarget = { current: null };

interface BlurredScreenProps {
    routeKey: string;
    backgroundColor?: string;
    onTargetChange: (routeKey: string, view: BlurTarget["current"]) => void;
    children: React.ReactNode;
}

/** A tab screen that the tab bar can blur */
const BlurredScreen: React.FC<BlurredScreenProps> = ({ routeKey, backgroundColor, onTargetChange, children }) => {
    // a stable callback: with a new one on every render React would report null and the view again and again
    const ref = useCallback(
        (view: BlurTarget["current"]) => onTargetChange(routeKey, view),
        [routeKey, onTargetChange],
    );

    return (
        <BlurTargetView
            ref={ref}
            // the target is captured on its own: give it the scene background, or the blur shows through
            style={{ flex: 1, backgroundColor }}
        >
            {children}
        </BlurTargetView>
    );
};

const AppTabsRouter: React.FC<AppTabsRouterProps> = ({
    children,
}) => {
    const theme = useTheme();
    const headerOptions = useHeaderOptions();

    // Android blur (expo-blur) only blurs what is inside a BlurTargetView, and the BlurView must not be
    // inside that target. Every tab screen gets its own target; the tab bar blurs the focused one.
    // They are in the state, with a new object for every view: BlurView compares `current` of the previous and the new
    // prop, so it doesn't notice a view that was mounted later or again under the same ref, and the blur is lost.
    const [blurTargets, setBlurTargets] = useState<Record<string, BlurTarget>>({});
    const handleTargetChange = useCallback((routeKey: string, view: BlurTarget["current"]) => {
        setBlurTargets(prev => ({ ...prev, [routeKey]: view ? { current: view } : NO_TARGET }));
    }, []);

    return (
        <Tabs
            tabBar={(props) => (
                <AppTabs
                    {...props}
                    blurTarget={blurTargets[props.state.routes[props.state.index].key] ?? NO_TARGET}
                />
            )}
            screenLayout={({ route, children: screen }) => (
                <BlurredScreen
                    routeKey={route.key}
                    backgroundColor={theme.background?.val}
                    onTargetChange={handleTargetChange}
                >
                    {screen}
                </BlurredScreen>
            )}
            screenOptions={{
                ...headerOptions,
                headerRight: SettingsHeaderButton,
                // the JS tabs header doesn't pad custom header elements, keep the icon off the edge
                headerRightContainerStyle: {
                    paddingRight: 16,
                },
                sceneStyle: {
                    backgroundColor: theme.background?.val,
                }
            }}
        >
            {children}
        </Tabs >
    );
};

export default AppTabsRouter;
