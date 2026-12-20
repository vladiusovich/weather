import { normalizeSymptomName } from "@domain/diary/symptomName";
import { Symptom } from "@domain/diary/types";

export interface SymptomSearchResult<T extends Symptom> {
    /** Symptoms to show for the query */
    filtered: T[];
    /** The query is the name of a symptom that is already offered */
    exactMatch: boolean;
    /** The query is the name of a hidden symptom: adding brings it back instead of creating a duplicate */
    hiddenMatch?: T;
    /** A new symptom (or a hidden one) can be added for the query */
    canAdd: boolean;
}

/**
 * Search in the note form. Matches what the user sees (translated) and the stored name.
 * Hidden symptoms are not offered, unless the note already has them.
 */
export const searchSymptoms = <T extends Symptom>(
    symptoms: T[],
    query: string,
    getLabel: (s: T) => string,
    selectedIds: string[] = [],
): SymptomSearchResult<T> => {
    const q = normalizeSymptomName(query);
    const withLabels = symptoms.map((s) => ({
        s,
        label: normalizeSymptomName(getLabel(s)),
        raw: normalizeSymptomName(s.name),
    }));
    const isMatch = ({ label, raw }: { label: string; raw: string }) => label === q || raw === q;

    const offered = withLabels.filter(({ s }) => !s.isHidden || selectedIds.includes(s.id));
    const filtered = q
        ? offered.filter(({ label, raw }) => label.includes(q) || raw.includes(q))
        : offered;

    const exactMatch = q.length > 0 && offered.some(isMatch);
    const hiddenMatch = q.length > 0 && !exactMatch ? withLabels.find(isMatch)?.s : undefined;

    return {
        filtered: filtered.map(({ s }) => s),
        exactMatch,
        hiddenMatch,
        canAdd: q.length > 0 && !exactMatch,
    };
};
