/** Pain is scored 1–10 in the form (0 may exist in older notes) */
export type PainLevel = "none" | "low" | "medium" | "high";

export const getPainLevel = (strength: number): PainLevel => {
    if (strength <= 0) return "none";
    if (strength <= 3) return "low";
    if (strength <= 6) return "medium";
    return "high";
};
