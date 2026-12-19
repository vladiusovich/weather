import { createTamagui } from "tamagui";
import { themes } from "./themes";
import { defaultConfig } from "@tamagui/config/v5";
import { animations } from "./src/theme/animations";
import { fonts } from "./src/theme/fonts";
import { sizing } from "./src/theme/sizing";

const options = {
    ...defaultConfig,
    animations,
    fonts,
    sizing,
    themes,
    settings: {
        ...defaultConfig.settings,
        // explicit, because newer Tamagui configs have other defaults and they affect the flex layout
        styleCompat: "legacy",
        defaultPosition: "relative",
    },
} as const;

const config = createTamagui(options);

export type AppConfig = typeof config;

export const createConfig = () => createTamagui(options);

export type TamaguiCustomConfig = AppConfig;

declare module "tamagui" {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-shadow
    interface TamaguiCustomConfig extends AppConfig { }
}


export default config;
