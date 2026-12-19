import { createTamagui } from "tamagui";
import { createV6Config } from "@tamagui/config/v6-base";
import { colorScales, themes } from "./themes";
import { animations } from "./src/theme/animations";
import { fonts } from "./src/theme/fonts";
import { sizing } from "./src/theme/sizing";

const v6Config = createV6Config({ themes, scales: colorScales });

const options = {
    ...v6Config,
    animations,
    fonts,
    sizing,
    settings: {
        ...v6Config.settings,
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
