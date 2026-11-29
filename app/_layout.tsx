import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { observer } from "mobx-react-lite";
import { TamaguiProvider, Theme } from "tamagui";
import config from "../tamagui.config";
import { PortalProvider } from "@tamagui/portal";
import BackgroundUpdateProvider from "@theme/BackgroundUpdateProvider";
import useAppTheme from "@theme/useAppTheme";
import Router from "src/shared/route";
import AppContextProvider from "src/appInit/appContext/AppContextProvider";
import { KeyboardProvider } from "react-native-keyboard-controller";

SplashScreen.preventAutoHideAsync();

// Lives inside AppContextProvider: the theme preference comes from the settings store
const ThemedApp = observer(() => {
    const theme = useAppTheme();

    return (
        <TamaguiProvider config={config} defaultTheme={theme}>
            <Theme name={theme}>
                <PortalProvider shouldAddRootHost>
                    <BackgroundUpdateProvider />
                    <StatusBar style={theme === "dark" ? "light" : "dark"} />
                    <Router.Stack>
                        <Stack.Screen name='(tabs)' options={{ headerShown: false }} />
                        <Stack.Screen name='+not-found' options={{ headerShown: false }} />
                    </Router.Stack>
                </PortalProvider>
            </Theme>
        </TamaguiProvider>
    );
});

const RootLayout = () => (
    // one source of keyboard height/animation for both platforms (see react-native-keyboard-controller)
    <KeyboardProvider>
        <AppContextProvider>
            <ThemedApp />
        </AppContextProvider>
    </KeyboardProvider>
);

export default RootLayout;
