import { createThemes, defaultComponentThemes } from "@tamagui/theme-builder";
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
    "hsla(220, 20%, 99%, 1)",
    "hsla(220, 18%, 97%, 1)",
    "hsla(220, 16%, 94%, 1)",
    "hsla(220, 14%, 91%, 1)",
    "hsla(220, 13%, 88%, 1)",
    "hsla(220, 12%, 84%, 1)",
    "hsla(220, 11%, 78%, 1)",
    "hsla(220, 10%, 68%, 1)",
    "hsla(220, 8%, 52%, 1)",
    "hsla(220, 8%, 46%, 1)",
    "hsla(220, 10%, 36%, 1)",
    "hsla(220, 20%, 10%, 1)",
];

const lightShadows = {
    shadow1: "rgba(0,0,0,0.04)",
    shadow2: "rgba(0,0,0,0.08)",
    shadow3: "rgba(0,0,0,0.16)",
    shadow4: "rgba(0,0,0,0.24)",
    shadow5: "rgba(0,0,0,0.32)",
    shadow6: "rgba(0,0,0,0.4)",
};

const darkShadows = {
    shadow1: "rgba(0,0,0,0.2)",
    shadow2: "rgba(0,0,0,0.3)",
    shadow3: "rgba(0,0,0,0.4)",
    shadow4: "rgba(0,0,0,0.5)",
    shadow5: "rgba(0,0,0,0.6)",
    shadow6: "rgba(0,0,0,0.7)",
};

// we're adding some example sub-themes for you to show how they are done, "success" "warning", "error":

const builtThemes = createThemes({
    componentThemes: defaultComponentThemes,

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
                shadowColor: lightShadows.shadow1,
                bottomSheetBg: lightPalette[2],
                background: lightPalette[0],
                background0: lightPalette[1],
                background02: lightPalette[2],
                background04: lightPalette[3],
                background06: lightPalette[4],
                background08: lightPalette[5],
            },
            dark: {
                ...Colors.greenDark,
                ...Colors.redDark,
                ...Colors.yellowDark,
                ...darkShadows,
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
            light: [
                "hsla(173, 80%, 28%, 1)",
                "hsla(173, 78%, 31%, 1)",
                "hsla(173, 76%, 34%, 1)",
                "hsla(173, 72%, 37%, 1)",
                "hsla(173, 68%, 40%, 1)",
                "hsla(173, 62%, 44%, 1)",
                "hsla(173, 56%, 49%, 1)",
                "hsla(173, 52%, 55%, 1)",
                "hsla(173, 55%, 62%, 1)",
                "hsla(173, 60%, 70%, 1)",
                "hsla(170, 60%, 92%, 1)",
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

export type Themes = typeof builtThemes

// the process.env conditional here is optional but saves web client-side bundle
// size by leaving out themes JS. tamagui automatically hydrates themes from CSS
// back into JS for you, and the bundler plugins set TAMAGUI_ENVIRONMENT. so
// long as you are using the Vite, Next, Webpack plugins this should just work,
// but if not you can just export builtThemes directly as themes:
export const themes: Themes =
    process.env.TAMAGUI_ENVIRONMENT === "client" &&
        process.env.NODE_ENV === "production"
        ? ({} as any)
        : (builtThemes as any);
