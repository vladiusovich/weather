import { groupByDay } from "../utils/groupByDay";
import { getMaxPain, getPainLevel, sortByPainDesc } from "@utils/painLevel";

const note = (id: string, date: Date) => ({ id, date: date.toISOString(), comment: null, symptoms: [] });

describe("groupByDay", () => {
    it("groups notes by local day and keeps the incoming order", () => {
        const items = [
            note("a", new Date(2026, 10, 29, 20, 0)),
            note("b", new Date(2026, 10, 29, 8, 0)),
            note("c", new Date(2026, 10, 27, 12, 0)),
        ];

        const sections = groupByDay(items);

        expect(sections.map((s) => s.key)).toEqual(["2026-11-29", "2026-11-27"]);
        expect(sections[0].data.map((i) => i.id)).toEqual(["a", "b"]);
    });

    it("returns no sections for an empty list", () => {
        expect(groupByDay([])).toEqual([]);
    });
});

describe("painLevel", () => {
    it.each([
        [0, "none"], [1, "low"], [3, "low"], [4, "medium"], [6, "medium"], [7, "high"], [10, "high"],
    ])("%i -> %s", (strength, level) => {
        expect(getPainLevel(strength)).toBe(level);
    });

    it("finds the strongest pain and sorts by it", () => {
        const symptoms = [
            { id: "1", name: "a", strengthOfPain: 2 },
            { id: "2", name: "b", strengthOfPain: 8 },
            { id: "3", name: "c", strengthOfPain: 5 },
        ];

        expect(getMaxPain(symptoms)).toBe(8);
        expect(getMaxPain([])).toBe(0);
        expect(sortByPainDesc(symptoms).map((s) => s.id)).toEqual(["2", "3", "1"]);
    });
});
