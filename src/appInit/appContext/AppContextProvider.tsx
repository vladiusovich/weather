import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import AppContext from "./AppStoreContext";
import { AppContextCreator } from "src/appInit/appContextCreator";
import { SplashScreen } from "expo-router";
import { AppContextType } from "../types/AppContextType";

export interface AppStoreProviderProps {
    children: React.ReactNode;
}

/*
    Async init in runtime. Avoid EAS's buildtime errors.
*/
const AppContextProvider: React.FC<AppStoreProviderProps> = ({ children }) => {
    // TODO: provide servesies also?
    const [appStore, setAppStore] = useState<AppContextType | null>(null);

    useEffect(() => {
        const init = (async () => {
            const ctx = new AppContextCreator();
            const context = await ctx.create();
            setAppStore(context);
        });

        if (appStore) {
            SplashScreen.hideAsync();
        } else {
            init();
        }
    }, [appStore]);

    if (!appStore) return null;

    return (
        <AppContext.Provider value={appStore}>
            {children}
        </AppContext.Provider>
    );
};

export default observer(AppContextProvider);
