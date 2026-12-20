/** Pollen types of the CAMS European forecast */
export type PollenType = "alder" | "birch" | "grass" | "mugwort" | "olive" | "ragweed";

/** In the order they usually appear in a season: trees in spring, grass in summer, weeds in late summer */
export const POLLEN_TYPES: readonly PollenType[] = ["alder", "birch", "olive", "grass", "mugwort", "ragweed"];
