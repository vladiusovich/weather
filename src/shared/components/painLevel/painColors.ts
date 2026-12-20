import { PainLevel } from "@domain/diary/painLevel";

type PainColors = {
    /** Solid accent: card stripe, counter background */
    accent: string;
    /** Text drawn on top of `accent` */
    onAccent: string;
    /** Soft tint: chip background */
    soft: string;
};

export const painColors: Record<PainLevel, PainColors> = {
    none: { accent: "green-9", onAccent: "white", soft: "green-3" },
    low: { accent: "green-9", onAccent: "white", soft: "green-3" },
    medium: { accent: "yellow-9", onAccent: "black", soft: "yellow-3" },
    high: { accent: "red-9", onAccent: "white", soft: "red-3" },
};
