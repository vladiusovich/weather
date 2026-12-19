import { createThemes } from "@tamagui/config-v5/builder";
import * as Colors from "@tamagui/colors";

// 1-2: app bg, 3-5: surfaces/hover/press, 6-8: borders,
// 9-10: solid elements, 11: secondary text, 12: primary text
const darkPalette = [
    "hsla(220, 10%, 7%, 1)",
    "hsla(220, 10%, 10%, 1)",
    "hsla(220, 9%, 13%, 1)",
    "hsla(220, 9%, 16%, 1)",
    "hsla(220, 8%, 19%, 1)",
    "hsla(220, 8%, 23%, 1)",
    "hsla(220, 7%, 29%, 1)",
    "hsla(220, 6%, 37%, 1)",
    "hsla(220, 5%, 47%, 1)",
    "hsla(220, 5%, 55%, 1)",
    "hsla(220, 6%, 72%, 1)",
    "hsla(220, 10%, 95%, 1)",
];
const lightPalette = [
    "hsla(220, 20%, 98%, 1)",
    "hsla(220, 20%, 96%, 1)",
    "hsla(220, 18%, 93%, 1)",
    "hsla(220, 16%, 90%, 1)",
    "hsla(220, 15%, 87%, 1)",
    "hsla(220, 14%, 83%, 1)",
    "hsla(220, 12%, 76%, 1)",
    "hsla(220, 10%, 64%, 1)",
    "hsla(220, 9%, 50%, 1)",
    "hsla(220, 10%, 42%, 1)",
    "hsla(220, 14%, 32%, 1)",
    "hsla(220, 25%, 12%, 1)",
];

// Light surfaces don't follow the palette order like dark ones do:
// the app background is a soft gray, cards (Paper/List) are white,
// nested blocks and selected states are slightly darker grays.
const lightSurfaces = {
    background: "hsla(220, 20%, 96%, 1)",
    background0: "hsla(220, 20%, 98%, 1)",
    background02: "hsla(220, 18%, 93%, 1)",
    background04: "hsla(0, 0%, 100%, 1)",
    background06: "hsla(220, 16%, 90%, 1)",
    background08: "hsla(220, 18%, 86%, 1)",
};

const lightShadows = {
    shadow1: "rgba(16,24,40,0.04)",
    shadow2: "rgba(16,24,40,0.06)",
    shadow3: "rgba(16,24,40,0.1)",
    shadow4: "rgba(16,24,40,0.14)",
    shadow5: "rgba(16,24,40,0.18)",
    shadow6: "rgba(16,24,40,0.22)",
};

const darkShadows = {
    shadow1: "rgba(0,0,0,0.2)",
    shadow2: "rgba(0,0,0,0.3)",
    shadow3: "rgba(0,0,0,0.4)",
    shadow4: "rgba(0,0,0,0.5)",
    shadow5: "rgba(0,0,0,0.6)",
    shadow6: "rgba(0,0,0,0.7)",
};

// Geomagnetic activity levels (Kp/Ap scale), green -> red -> purple.
// Also used as text color, so light mode takes darker shades to stay readable on white,
// dark mode takes lighter ones to stay readable on near-black.
const kpLight = {
    kpQuiet: "#2E7D32",
    kpUnsettled: "#7C8B00",
    kpActive: "#B26A00",
    kpG1: "#E65100",
    kpG2: "#D84315",
    kpG3: "#C62828",
    kpG4: "#8E0000",
    kpG5: "#6A1B9A",
};

const kpDark = {
    kpQuiet: "#66BB6A",
    kpUnsettled: "#D4E157",
    kpActive: "#FFCA28",
    kpG1: "#FFA726",
    kpG2: "#FF7043",
    kpG3: "#EF5350",
    kpG4: "#FF1744",
    kpG5: "#CE93D8",
};

// Chart series: pain and the Kp overlay (statistics), hourly pressure, temperature, dew point, humidity,
// air quality index, pollutants and pollen. Temperature and dew point share a chart, so do PM2.5 and PM10
// (purple / amber) and NO₂, O₃ and SO₂ (brown / blue / pink): those sets are picked for colorblind separation, and every color
// for 3:1 contrast against the card surface of its mode (white / dark gray) without being too pale.
const chartLight = {
    chartPain: "#5B9A28",
    chartKp: "#7C5CD6",
    chartPressure: "#1E6FD9",
    chartTemperature: "#E0662B",
    chartDewPoint: "#3949AB",
    chartHumidity: "#00897B",
    chartAqi: "#546E7A",
    chartPm25: "#8E24AA",
    chartPm10: "#B26A00",
    chartNitrogenDioxide: "#795548",
    chartOzone: "#0277BD",
    chartSulphurDioxide: "#C2185B",
    chartPollen: "#558B2F",
};

const chartDark = {
    chartPain: "#8CC152",
    chartKp: "#A78BFA",
    chartPressure: "#64B5F6",
    chartTemperature: "#E07B28",
    chartDewPoint: "#7986CB",
    chartHumidity: "#26A69A",
    chartAqi: "#90A4AE",
    chartPm25: "#CE93D8",
    chartPm10: "#FFB74D",
    chartNitrogenDioxide: "#BCAAA4",
    chartOzone: "#4FC3F7",
    chartSulphurDioxide: "#F06292",
    chartPollen: "#9CCC65",
};

// we're adding some example sub-themes for you to show how they are done, "success" "warning", "error":

const builtThemes = createThemes({
    // v3 doesn't apply them: our components set their colors themselves
    componentThemes: {},

    base: {
        palette: {
            dark: darkPalette,
            light: lightPalette,
        },

        extra: {
            light: {
                ...Colors.green,
                ...Colors.red,
                ...Colors.yellow,
                ...lightShadows,
                ...kpLight,
                ...chartLight,
                shadowColor: lightShadows.shadow1,
                bottomSheetBg: lightSurfaces.background04,
                ...lightSurfaces,
            },
            dark: {
                ...Colors.greenDark,
                ...Colors.redDark,
                ...Colors.yellowDark,
                ...darkShadows,
                ...kpDark,
                ...chartDark,
                shadowColor: darkShadows.shadow1,
                bottomSheetBg: darkPalette[2],
                background: darkPalette[0],
                background0: darkPalette[1],
                background02: darkPalette[2],
                background04: darkPalette[3],
                background06: darkPalette[4],
                background08: darkPalette[5],
            },
        },
    },

    accent: {
        palette: {
            dark: [
                "hsla(173, 65%, 26%, 1)",
                "hsla(173, 63%, 29%, 1)",
                "hsla(173, 61%, 32%, 1)",
                "hsla(173, 59%, 35%, 1)",
                "hsla(173, 57%, 38%, 1)",
                "hsla(173, 55%, 42%, 1)",
                "hsla(173, 53%, 46%, 1)",
                "hsla(173, 51%, 50%, 1)",
                "hsla(173, 55%, 56%, 1)",
                "hsla(173, 60%, 62%, 1)",
                "hsla(170, 45%, 86%, 1)",
                "hsla(0, 0%, 100%, 1)",
            ],
            // darker mid-range than dark mode: accent7 is used for icons,
            // tab labels and switches on white, so it needs real contrast
            light: [
                "hsla(174, 80%, 24%, 1)",
                "hsla(174, 78%, 26%, 1)",
                "hsla(174, 76%, 28%, 1)",
                "hsla(174, 74%, 30%, 1)",
                "hsla(174, 72%, 32%, 1)",
                "hsla(174, 70%, 34%, 1)",
                "hsla(174, 68%, 36%, 1)",
                "hsla(174, 60%, 42%, 1)",
                "hsla(174, 55%, 48%, 1)",
                "hsla(174, 50%, 56%, 1)",
                "hsla(170, 55%, 93%, 1)",
                "hsla(0, 0%, 100%, 1)",
            ],
        },
    },

    childrenThemes: {
        warning: {
            palette: {
                dark: Object.values(Colors.yellowDark),
                light: Object.values(Colors.yellow),
            },
        },

        error: {
            palette: {
                dark: Object.values(Colors.redDark),
                light: Object.values(Colors.red),
            },
        },

        success: {
            palette: {
                dark: Object.values(Colors.greenDark),
                light: Object.values(Colors.green),
            },
        },
    },

    // optionally add more, can pass palette or template

    // grandChildrenThemes: {
    //   alt1: {
    //     template: 'alt1',
    //   },
    //   alt2: {
    //     template: 'alt2',
    //   },
    //   surface1: {
    //     template: 'surface1',
    //   },
    //   surface2: {
    //     template: 'surface2',
    //   },
    //   surface3: {
    //     template: 'surface3',
    //   },
    // },
});

// Tamagui 3 components and style strings use the kebab-case names ("border-color"),
// but the builder only creates camelCase ones, and a missing name loses the style without an error.
// Our own names (kpQuiet, chartPain, bottomSheetBg) keep their spelling.
const KEBAB_NAMES = {
    accentBackground: "accent-background",
    accentColor: "accent-color",
    backgroundHover: "background-hover",
    backgroundPress: "background-press",
    backgroundFocus: "background-focus",
    borderColor: "border-color",
    borderColorHover: "border-color-hover",
    borderColorPress: "border-color-press",
    borderColorFocus: "border-color-focus",
    colorHover: "color-hover",
    colorPress: "color-press",
    colorFocus: "color-focus",
    colorTransparent: "color-transparent",
    placeholderColor: "placeholder-color",
    outlineColor: "outline-color",
    shadowColor: "shadow-color",
} as const;

type KebabNames = typeof KEBAB_NAMES;

type WithKebabNames<Theme> = Theme & {
    [Key in keyof KebabNames & keyof Theme as KebabNames[Key]]: Theme[Key];
};

const addKebabNames = <Theme extends object>(theme: Theme) => {
    const aliases = Object.entries(KEBAB_NAMES)
        .filter(([name]) => name in theme)
        .map(([name, kebabName]) => [kebabName, theme[name as keyof Theme]]);

    return { ...theme, ...Object.fromEntries(aliases) } as WithKebabNames<Theme>;
};

export type Themes = {
    [Name in keyof typeof builtThemes]: WithKebabNames<(typeof builtThemes)[Name]>;
};

const namedThemes = Object.fromEntries(
    Object.entries(builtThemes).map(([name, theme]) => [name, addKebabNames(theme)]),
) as Themes;

// the process.env conditional here is optional but saves web client-side bundle
// size by leaving out themes JS. tamagui automatically hydrates themes from CSS
// back into JS for you, and the bundler plugins set TAMAGUI_ENVIRONMENT. so
// long as you are using the Vite, Next, Webpack plugins this should just work,
// but if not you can just export namedThemes directly as themes:
export const themes: Themes =
    process.env.TAMAGUI_ENVIRONMENT === "client" &&
        process.env.NODE_ENV === "production"
        ? ({} as any)
        : namedThemes;
