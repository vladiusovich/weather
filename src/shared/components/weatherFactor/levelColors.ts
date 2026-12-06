import { FactorLevel } from "@utils/factorLevel.helper";

/** Theme tokens shared with the Kp scale: green, amber, red */
export const FACTOR_LEVEL_COLORS = {
    calm: "$kpQuiet",
    moderate: "$kpActive",
    strong: "$kpG3",
} as const satisfies Record<FactorLevel, string>;
