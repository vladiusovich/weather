import { SymptomEntity } from "@db/schema";

export const normalizeSymptomName = (s: string) => s.trim().toLocaleLowerCase();

export type SymptomNameError = "required" | "duplicate";

/**
 * Checks a new name against the other symptoms, both the stored name and what the user sees
 * (seeded symptoms are shown translated).
 */
export const validateSymptomName = (
    name: string,
    symptoms: SymptomEntity[],
    getLabel: (s: SymptomEntity) => string,
    exceptId?: string,
): SymptomNameError | undefined => {
    const query = normalizeSymptomName(name);
    if (!query) return "required";

    const taken = symptoms.some((s) => s.id !== exceptId
        && (normalizeSymptomName(s.name) === query || normalizeSymptomName(getLabel(s)) === query));

    return taken ? "duplicate" : undefined;
};

/** Visible first, then hidden; alphabetical by what the user sees inside each group */
export const sortSymptomsForManagement = (
    symptoms: SymptomEntity[],
    getLabel: (s: SymptomEntity) => string,
): SymptomEntity[] => {
    return [...symptoms].sort((a, b) => Number(a.isHidden) - Number(b.isHidden)
        || getLabel(a).localeCompare(getLabel(b)));
};

export interface SymptomSearchResult<T extends SymptomEntity> {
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
export const searchSymptoms = <T extends SymptomEntity>(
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
