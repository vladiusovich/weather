import { getTokenValue } from "tamagui";

/**
 * Sizes of buttons, switches, checkboxes and list items, named after our size tokens.
 * Tamagui 3 replaces them with "xs".."xl" by default, and those controls are smaller than ours.
 * `px.height` is without the 1px border on each side, as Tamagui expects.
 */
export const sizing = {
    default: "4",
    sizes: {
        "2": {
            fontSize: "2", controlFontSize: "2", paddingInline: "2", paddingBlock: "1-5", gap: "5px", radius: "2",
            px: { height: 26, icon: 12, square: 13 },
        },
        "2-5": {
            fontSize: "4", controlFontSize: "4", paddingInline: "2-5", paddingBlock: "1-5", gap: "10px", radius: "4",
            px: { height: 30, icon: 12, square: 14 },
        },
        "3": {
            fontSize: "3", controlFontSize: "3", paddingInline: "3", paddingBlock: "2", gap: "7px", radius: "3",
            px: { height: 34, icon: 13, square: 16 },
        },
        "4": {
            fontSize: "4", controlFontSize: "4", paddingInline: "4", paddingBlock: "2-5", gap: "9px", radius: "4",
            px: { height: 42, icon: 14, square: 20 },
        },
        "5": {
            fontSize: "5", controlFontSize: "5", paddingInline: "5", paddingBlock: "3-5", gap: "10px", radius: "5",
            px: { height: 50, icon: 16, square: 23 },
        },
    },
} as const;

export type ControlSize = keyof typeof sizing.sizes;

export const DEFAULT_CONTROL_SIZE: ControlSize = sizing.default;

/** Full height of a control, borders included: the size token with the same name */
export const getControlHeight = (size: ControlSize): number => getTokenValue(size, "size");
