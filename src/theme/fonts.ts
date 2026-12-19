import { createFont, isWeb } from "tamagui";

// Our own copy of the @tamagui/config/v4 font scale: newer Tamagui configs use other sizes,
// line heights and weights, so a library update would change every text in the app.
const BODY_SIZES = {
    1: 11,
    2: 12,
    3: 13,
    4: 14,
    true: 14,
    5: 16,
    6: 18,
    7: 20,
    8: 23,
    9: 30,
    10: 46,
    11: 55,
    12: 62,
    13: 72,
    14: 92,
    15: 114,
    16: 134,
} as const;

type FontScale = Record<keyof typeof BODY_SIZES, number>;

const HEADING_SCALE = 1.4;
const LINE_HEIGHT_EXTRA = 10;

const mapScale = (scale: FontScale, fn: (value: number) => number) =>
    Object.fromEntries(Object.entries(scale).map(([key, value]) => [key, fn(value)])) as FontScale;

const createAppFont = (size: FontScale) => createFont({
    family: isWeb
        ? "-apple-system, system-ui, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
        : "System",
    size,
    lineHeight: mapScale(size, value => value + LINE_HEIGHT_EXTRA),
    // a single value applies to the whole scale
    weight: { 4: "300" },
    letterSpacing: { 4: 0 },
});

export const fonts = {
    body: createAppFont(BODY_SIZES),
    heading: createAppFont(mapScale(BODY_SIZES, value => value * HEADING_SCALE)),
};
