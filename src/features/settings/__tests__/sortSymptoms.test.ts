import { sortSymptomsForManagement } from "../utils/sortSymptoms";

const symptoms = [
    { id: "1", name: "Headache", isHidden: false },
    { id: "2", name: "Колено", isHidden: true },
    { id: "3", name: "Back pain", isHidden: false },
];

const labels: Record<string, string> = { Headache: "Головная боль", "Back pain": "Боль в спине" };
const getLabel = (s: { name: string }) => labels[s.name] ?? s.name;

describe("sortSymptomsForManagement", () => {
    it("puts visible first, alphabetically by label", () => {
        expect(sortSymptomsForManagement(symptoms, getLabel).map((s) => s.id)).toEqual(["3", "1", "2"]);
    });
});
