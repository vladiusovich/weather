// v2: native LinearGradient must be registered once, before any component renders
import "@tamagui/native/setup-expo-linear-gradient";
import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { observer } from "mobx-react-lite";
import { TamaguiProvider, Theme } from "tamagui";
import config from "../tamagui.config";
import BackgroundUpdateProvider from "@theme/BackgroundUpdateProvider";
import useAppTheme from "@theme/useAppTheme";
import Router from "@shared/route";
import AppContextProvider from "@appInit/appContext/AppContextProvider";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

// Lives inside AppContextProvider: the theme preference comes from the settings store
const ThemedApp = observer(() => {
    const theme = useAppTheme();

    return (
        <TamaguiProvider config={config} defaultTheme={theme}>
            <Theme name={theme}>
                {/* v2: TamaguiProvider already includes PortalProvider with a root host */}
                <BackgroundUpdateProvider />
                <StatusBar style={theme === "dark" ? "light" : "dark"} />
                <Router.Stack>
                    <Stack.Screen name='(tabs)' options={{ headerShown: false }} />
                    <Stack.Screen name='+not-found' options={{ headerShown: false }} />
                </Router.Stack>
            </Theme>
        </TamaguiProvider>
    );
});

const RootLayout = () => (
    // RNGH gestures (slider, charts) must coordinate with native scroll views across the whole app
    <GestureHandlerRootView style={{ flex: 1 }}>
        {/* one source of keyboard height/animation for both platforms (see react-native-keyboard-controller) */}
        <KeyboardProvider>
            <AppContextProvider>
                <ThemedApp />
            </AppContextProvider>
        </KeyboardProvider>
    </GestureHandlerRootView>
);

export default RootLayout;
