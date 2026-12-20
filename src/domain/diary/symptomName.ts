import { Symptom } from "./types";

export const normalizeSymptomName = (s: string) => s.trim().toLocaleLowerCase();

export type SymptomNameError = "required" | "duplicate";

/**
 * Checks a new name against the other symptoms, both the stored name and what the user sees
 * (seeded symptoms are shown translated).
 */
export const validateSymptomName = (
    name: string,
    symptoms: Symptom[],
    getLabel: (s: Symptom) => string,
    exceptId?: string,
): SymptomNameError | undefined => {
    const query = normalizeSymptomName(name);
    if (!query) return "required";

    const taken = symptoms.some((s) => s.id !== exceptId
        && (normalizeSymptomName(s.name) === query || normalizeSymptomName(getLabel(s)) === query));

    return taken ? "duplicate" : undefined;
};
