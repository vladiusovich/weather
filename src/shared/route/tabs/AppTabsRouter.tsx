import { Tabs } from "expo-router";
import React, { ComponentRef, createRef, RefObject, useCallback, useRef } from "react";
import { View } from "react-native";
import { BlurTargetView } from "expo-blur";
import AppTabs from "./appTabs/AppTabs";
import { useTheme } from "tamagui";
import useHeaderOptions, { SettingsHeaderButton } from "../useHeaderOptions";

export type AppTabsRouterProps = {
    children: React.ReactNode;
}

const AppTabsRouter: React.FC<AppTabsRouterProps> = ({
    children,
}) => {
    const theme = useTheme();
    const headerOptions = useHeaderOptions();

    // Android blur (expo-blur) only blurs what is inside a BlurTargetView, and the BlurView must not be
    // inside that target. Every tab screen gets its own target; the tab bar blurs the focused one.
    const blurTargets = useRef<Record<string, RefObject<ComponentRef<typeof View> | null>>>({});
    const getBlurTarget = useCallback((routeKey: string) => {
        blurTargets.current[routeKey] ??= createRef<ComponentRef<typeof View>>();
        return blurTargets.current[routeKey];
    }, []);

    return (
        <Tabs
            tabBar={(props) => (
                <AppTabs
                    {...props}
                    blurTarget={getBlurTarget(props.state.routes[props.state.index].key)}
                />
            )}
            screenLayout={({ route, children: screen }) => (
                <BlurTargetView
                    ref={getBlurTarget(route.key)}
                    // the target is captured on its own: give it the scene background, or the blur shows through
                    style={{ flex: 1, backgroundColor: theme.background?.val }}
                >
                    {screen}
                </BlurTargetView>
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
