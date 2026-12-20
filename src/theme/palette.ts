import { themes } from "@tamagui/config/v6";

type V6Theme = typeof themes.light;

interface OwnGrays {
    card: string;
    press: string;
    highlight: string;
    control: string;
    controlPress: string;
}

// Colors are named after what they are used for. Components take these names and not the palette steps ("color-5"):
// the same step reads differently in the light and in the dark theme.
//
// Own grays instead of the palette steps: in the dark theme the steps are too far from the screen color,
// so cards and buttons stood out too much. The light card is as dark as it can be:
// on a darker one `textFaint` gets below 4.5:1 and the chart colors come close to 3:1.
const createSurfaces = (theme: V6Theme, { card, press, highlight, control, controlPress }: OwnGrays) => ({
    /** Cards on the screen: Paper, List, chips */
    surfaceCard: card,
    /** Pressed card or row: a soft change, between the card and `surfaceHighlight` */
    surfacePress: press,
    /** Block inside a card. The same as the screen: level and chart colors lose contrast on the next gray */
    surfaceNested: theme["color-1"],
    /** Input field on a sheet */
    surfaceField: card,
    /** Selected or current item */
    surfaceHighlight: highlight,
    bottomSheetBg: theme["color-1"],

    /** Buttons: fill, pressed fill, outline of buttons and fields */
    control,
    controlPress,
    controlBorder: theme["color-5"],
});

/** Grays of Tamagui Config v6 with our teal accent */
export const palette = {
    light: {
        ...themes.light,
        ...createSurfaces(themes.light, {
            card: "#ebe8ed",
            press: "#e3e0e6",
            highlight: "#dcd8e0",
            control: "#d7d3dc",
            controlPress: "#cbc6d1",
        }),

        // closer to the main text than in the dark theme: the middle grays are too pale on a light background
        /** Text a bit weaker than the main one */
        textSecondary: themes.light["color-10"],
        /** Captions, units, hints */
        textMuted: themes.light["color-9"],
        /** The weakest readable text, inactive icons, chart axes */
        textFaint: themes.light["color-8"],

        "accent-background": "hsla(174, 80%, 24%, 1)",
        "accent-color": "hsla(0, 0%, 100%, 1)",
        /** Pressed state of `accent-background` */
        accentPress: "hsla(174, 78%, 26%, 1)",
        /** Accent on a surface: icons, the active tab, a switch that is on */
        accentIcon: "hsla(174, 76%, 28%, 1)",
    },
    dark: {
        ...themes.dark,
        ...createSurfaces(themes.dark, {
            card: "#2a282d",
            press: "#312f35",
            highlight: "#3a373e",
            control: "#423f47",
            controlPress: "#514e57",
        }),

        textSecondary: themes.dark["color-9"],
        textMuted: themes.dark["color-7"],
        textFaint: themes.dark["color-6"],

        "accent-background": "hsla(173, 65%, 26%, 1)",
        "accent-color": "hsla(0, 0%, 100%, 1)",
        accentPress: "hsla(173, 63%, 29%, 1)",
        accentIcon: "hsla(173, 53%, 46%, 1)",
    },
};
