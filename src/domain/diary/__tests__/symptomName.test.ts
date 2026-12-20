import { validateSymptomName } from "../symptomName";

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
