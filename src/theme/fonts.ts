import { fonts as v6Fonts } from "@tamagui/config/v6-base";

/** Multiplier of the Config v6 font sizes. To change the size of every text, change this number. */
const FONT_SCALE = 1;
/** Smaller text is hard to read */
const MIN_FONT_SIZE = 11;

type Scale = Record<string, number>;

const mapScale = <T extends object>(scale: T, fn: (value: number, name: string) => number) =>
    Object.fromEntries(Object.entries(scale as Scale).map(([name, value]) => [name, fn(value, name)])) as T;

const isNumericName = (name: string) => Number.isFinite(Number(name));

const scaleFont = <T extends { size: object; lineHeight: object }>(font: T): T => ({
    ...font,
    size: mapScale(font.size, value => Math.max(MIN_FONT_SIZE, Math.round(value * FONT_SCALE))),
    // control heights are calculated from the named line heights ("sm", "lg"): those stay, or buttons get lower
    lineHeight: mapScale(font.lineHeight, (value, name) =>
        (isNumericName(name) ? Math.round(value * FONT_SCALE) : value)),
});

export const fonts = {
    body: scaleFont(v6Fonts.body),
    heading: scaleFont(v6Fonts.heading),
};
