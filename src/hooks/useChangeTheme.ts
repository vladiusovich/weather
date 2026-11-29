import { useState } from "react";
import useAppContext from "@hooks/useAppContext";
import { ThemeMode } from "src/appStore/settings/AppSettingsStore";

// Keeps the loader on screen long enough not to flicker on fast devices
const MIN_LOADER_MS = 200;

// Resolves after the next frame has been painted
const nextFrame = () => new Promise<void>((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
});

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const useChangeTheme = () => {
    const { appStore } = useAppContext();
    const { settings } = appStore;
    const [isLoading, setIsLoading] = useState(false);

    const changeTheme = async (mode: ThemeMode) => {
        if (isLoading || settings.themeMode === mode) return;
        setIsLoading(true);

        try {
            // let the loader paint before the whole tree re-renders with the new theme
            await nextFrame();
            await Promise.all([
                (async () => {
                    await settings.setThemeMode(mode);
                    // wait until the re-themed tree is committed and painted
                    await nextFrame();
                })(),
                wait(MIN_LOADER_MS),
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        changeTheme,
        isLoading,
    };
};

export default useChangeTheme;
