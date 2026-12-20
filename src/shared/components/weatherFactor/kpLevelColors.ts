import { KpLevel } from "@domain/factors/kpLevel";

/** Theme tokens (see themes.ts): separate shades for light and dark mode */
export const KP_LEVEL_COLORS = {
    quiet: "kpQuiet",
    unsettled: "kpUnsettled",
    active: "kpActive",
    g1: "kpG1",
    g2: "kpG2",
    g3: "kpG3",
    g4: "kpG4",
    g5: "kpG5",
} as const satisfies Record<KpLevel, `kp${string}`>;
