import { EaqiCategory } from "./airQuality.utils";

/**
 * Theme tokens of the EAQI bands, shared with the Kp scale: green to red like the EEA's scale,
 * and purple for "extremely poor" as the EEA uses
 */
export const EAQI_CATEGORY_COLORS = {
    good: "$kpQuiet",
    fair: "$kpUnsettled",
    moderate: "$kpActive",
    poor: "$kpG2",
    veryPoor: "$kpG4",
    extremelyPoor: "$kpG5",
} as const satisfies Record<EaqiCategory, string>;
