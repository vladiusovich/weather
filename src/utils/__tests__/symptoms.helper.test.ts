import { searchSymptoms, sortSymptomsForManagement, validateSymptomName } from "../symptoms.helper";

const symptoms = [
    { id: "1", name: "Headache", isHidden: false },
    { id: "2", name: "Колено", isHidden: true },
    { id: "3", name: "Back pain", isHidden: false },
];

const labels: Record<string, string> = { Headache: "Головная боль", "Back pain": "Боль в спине" };
const getLabel = (s: { name: string }) => labels[s.name] ?? s.name;

describe("validateSymptomName", () => {
    it("requires a name", () => {
        expect(validateSymptomName("   ", symptoms, getLabel)).toBe("required");
    });

    it("rejects both the stored and the translated name of another symptom", () => {
        expect(validateSymptomName(" headache ", symptoms, getLabel)).toBe("duplicate");
        expect(validateSymptomName("головная БОЛЬ", symptoms, getLabel)).toBe("duplicate");
        // hidden ones count too: a duplicate would appear once it is shown again
        expect(validateSymptomName("колено", symptoms, getLabel)).toBe("duplicate");
    });

    it("lets a symptom keep its own name", () => {
        expect(validateSymptomName("Головная боль", symptoms, getLabel, "1")).toBeUndefined();
        expect(validateSymptomName("Мигрень", symptoms, getLabel)).toBeUndefined();
    });
});

describe("sortSymptomsForManagement", () => {
    it("puts visible first, alphabetically by label", () => {
        expect(sortSymptomsForManagement(symptoms, getLabel).map((s) => s.id)).toEqual(["3", "1", "2"]);
    });
});

describe("searchSymptoms", () => {
    const ids = (r: { filtered: { id: string }[] }) => r.filtered.map((s) => s.id);

    it("offers only visible symptoms without a query", () => {
        const result = searchSymptoms(symptoms, "", getLabel);

        expect(ids(result)).toEqual(["1", "3"]);
        expect(result.canAdd).toBe(false);
    });

    it("keeps a hidden symptom the note already has", () => {
        expect(ids(searchSymptoms(symptoms, "", getLabel, ["2"]))).toEqual(["1", "2", "3"]);
    });

    it("finds by the translated and the stored name", () => {
        expect(ids(searchSymptoms(symptoms, "боль", getLabel))).toEqual(["1", "3"]);
        expect(ids(searchSymptoms(symptoms, "BACK", getLabel))).toEqual(["3"]);
    });

    it("doesn't offer to add a name that is already offered", () => {
        const result = searchSymptoms(symptoms, " Головная боль ", getLabel);

        expect(result.exactMatch).toBe(true);
        expect(result.canAdd).toBe(false);
        expect(result.hiddenMatch).toBeUndefined();
    });

    it("brings back a hidden symptom instead of creating a duplicate", () => {
        const result = searchSymptoms(symptoms, "колено", getLabel);

        expect(result.filtered).toEqual([]);
        expect(result.canAdd).toBe(true);
        expect(result.hiddenMatch?.id).toBe("2");
    });

    it("offers a new symptom for an unknown name", () => {
        const result = searchSymptoms(symptoms, "Мигрень", getLabel);

        expect(result.canAdd).toBe(true);
        expect(result.hiddenMatch).toBeUndefined();
    });
});
