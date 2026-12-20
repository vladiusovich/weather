import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import AppContext from "./AppStoreContext";
import { AppContextCreator } from "@appInit/appContextCreator";
import StartupError from "@appInit/startupError/StartupError";
import { SplashScreen } from "expo-router";
import { AppContextType } from "../types/AppContextType";

export interface AppStoreProviderProps {
    children: React.ReactNode;
}

type StartupStatus = "starting" | "failed" | "retrying";

/*
    Async init in runtime. Avoid EAS's buildtime errors.
*/
const AppContextProvider: React.FC<AppStoreProviderProps> = ({ children }) => {
    // TODO: provide servesies also?
    const [appStore, setAppStore] = useState<AppContextType | null>(null);
    const [status, setStatus] = useState<StartupStatus>("starting");

    const init = useCallback(() => {
        new AppContextCreator().create().then(
            setAppStore,
            // the error is already logged by AppContextCreator
            () => setStatus("failed"),
        );
    }, []);

    useEffect(() => {
        init();
    }, [init]);

    // the splash screen covers the first attempt only: an error must be visible
    const isSplashOver = appStore !== null || status !== "starting";
    useEffect(() => {
        if (isSplashOver) {
            SplashScreen.hideAsync();
        }
    }, [isSplashOver]);

    const retry = () => {
        setStatus("retrying");
        init();
    };

    if (!appStore) {
        return isSplashOver
            ? <StartupError isRetrying={status === "retrying"} onRetry={retry} />
            : null;
    }

    return (
        <AppContext.Provider value={appStore}>
            {children}
        </AppContext.Provider>
    );
};

export default observer(AppContextProvider);
