import { Symptom } from "@domain/diary/types";

/** Visible first, then hidden; alphabetical by what the user sees inside each group */
export const sortSymptomsForManagement = (
    symptoms: Symptom[],
    getLabel: (s: Symptom) => string,
): Symptom[] => {
    return [...symptoms].sort((a, b) => Number(a.isHidden) - Number(b.isHidden)
        || getLabel(a).localeCompare(getLabel(b)));
};
