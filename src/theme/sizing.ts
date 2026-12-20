import { defaultSizing, resolveSizing } from "@tamagui/web";

/**
 * Sizes of buttons, switches, checkboxes and list items: the defaults of Config v6.
 * The heights are 24, 32, 36, 40 and 48. To change them, describe our own sizes here:
 * the config and all our controls take them from this file.
 */
export const sizing = defaultSizing;

export type ControlSize = keyof typeof sizing.sizes;

export const DEFAULT_CONTROL_SIZE: ControlSize = sizing.default;

/**
 * Text of a control: smaller than in Config v6.
 * It is separate from `sizing` because the heights are calculated from the fonts there.
 */
const TEXT_SIZES = {
    xs: "1",
    sm: "2",
    md: "2",
    lg: "3",
    xl: "4",
} as const satisfies Record<ControlSize, string>;

/** Token names and pixel values of a size. Call it while rendering: it needs the created config. */
export const getControlSizing = (size: ControlSize) => ({
    ...resolveSizing(size),
    ...sizing.sizes[size],
    fontSize: TEXT_SIZES[size],
});

/** Full height of a control */
export const getControlHeight = (size: ControlSize): number => getControlSizing(size).height;
