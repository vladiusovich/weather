import { useEffect } from "react";
import { Appearance, useColorScheme } from "react-native";
import useAppContext from "@hooks/useAppContext";

// Resolves the user's theme preference ("system" | "light" | "dark") into a concrete theme name.
// Also overrides the native appearance so system UI (alerts, pickers, keyboard) matches the app.
const useAppTheme = (): "light" | "dark" => {
    const { appStore } = useAppContext();
    const { themeMode } = appStore.settings;
    const systemScheme = useColorScheme();

    useEffect(() => {
        Appearance.setColorScheme(themeMode === "system" ? "unspecified" : themeMode);
    }, [themeMode]);

    if (themeMode !== "system") return themeMode;

    return systemScheme === "light" ? "light" : "dark";
};

export default useAppTheme;
