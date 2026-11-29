import { Tabs } from "expo-router";
import React from "react";
import AppTabs from "./appTabs/AppTabs";
import { useTheme } from "tamagui";
import useHeaderOptions from "../useHeaderOptions";

export type AppTabsRouterProps = {
    children: React.ReactNode;
}

const AppTabsRouter: React.FC<AppTabsRouterProps> = ({
    children,
}) => {
    const theme = useTheme();
    const headerOptions = useHeaderOptions();

    return (
        <Tabs
            tabBar={(props) => <AppTabs {...props} />}
            screenOptions={{
                ...headerOptions,
                sceneStyle: {
                    backgroundColor: theme.background.val,
                }
            }}
        >
            {children}
        </Tabs >
    );
};

export default AppTabsRouter;
