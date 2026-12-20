import { NoteSymptom } from "@domain/diary/types";

/** Pain is scored 1–10 in the form (0 may exist in older notes) */
export type PainLevel = "none" | "low" | "medium" | "high";

export const getPainLevel = (strength: number): PainLevel => {
    if (strength <= 0) return "none";
    if (strength <= 3) return "low";
    if (strength <= 6) return "medium";
    return "high";
};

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

export const getMaxPain = (symptoms: NoteSymptom[]): number => {
    return symptoms.reduce((max, s) => Math.max(max, s.strengthOfPain), 0);
};

/** Strongest first, so the most important symptom is read first */
export const sortByPainDesc = (symptoms: NoteSymptom[]): NoteSymptom[] => {
    return [...symptoms].sort((a, b) => b.strengthOfPain - a.strengthOfPain);
};

/** i18n key of a human-readable level name ("Mild", "Moderate", "Severe") */
export const getPainLabelKey = (strength: number): string => {
    return `common.painLevel.${getPainLevel(strength)}`;
};
