import { Symptom } from "@appTypes/diary/DiaryHistoryItem";

/** Pain is scored 0–10 (see PainIntensity slider) */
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
    none: { accent: "$green9", onAccent: "white", soft: "$green3" },
    low: { accent: "$green9", onAccent: "white", soft: "$green3" },
    medium: { accent: "$yellow9", onAccent: "black", soft: "$yellow3" },
    high: { accent: "$red9", onAccent: "white", soft: "$red3" },
};

export const getMaxPain = (symptoms: Symptom[]): number => {
    return symptoms.reduce((max, s) => Math.max(max, s.strengthOfPain), 0);
};

/** Strongest first, so the most important symptom is read first */
export const sortByPainDesc = (symptoms: Symptom[]): Symptom[] => {
    return [...symptoms].sort((a, b) => b.strengthOfPain - a.strengthOfPain);
};
