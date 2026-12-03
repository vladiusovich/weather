import {
    collectNoteSymptoms,
    filterNotes,
    formatDayRange,
    getPeriodRange,
    pickShownSymptoms,
    searchSymptomOptions,
    normalizeDayRange,
} from "../utils/filterNotes";
import { DiaryFilter, EMPTY_DIARY_FILTER, NO_SYMPTOMS_ID } from "@appTypes/diary/DiaryFilter";
import { DiaryHistoryItem, Symptom } from "@appTypes/diary/DiaryHistoryItem";

const headache: Symptom = { id: "s1", name: "headache", code: "headache", strengthOfPain: 5 };
const nausea: Symptom = { id: "s2", name: "Nausea", strengthOfPain: 3 };

const note = (id: string, date: Date, symptoms: Symptom[] = [], comment: string | null = null): DiaryHistoryItem => ({
    id,
    date: date.toISOString(),
    comment,
    symptoms,
});

const now = new Date(2026, 11, 4, 12, 0);
const notes = [
    note("today", new Date(2026, 11, 4, 9, 0), [headache], "After a long walk"),
    note("weekStart", new Date(2026, 10, 28, 0, 30), [nausea]),
    note("weekAgo", new Date(2026, 10, 27, 23, 0), []),
    note("old", new Date(2026, 5, 1, 10, 0), [headache, nausea], "Bad sleep"),
];

const labels: Record<string, string> = { headache: "Головная боль" };
const options = {
    now,
    getSymptomLabel: (s: Symptom) => labels[s.code ?? ""] ?? s.name,
    noSymptomsLabel: "Без симптомов",
};

const ids = (items: DiaryHistoryItem[]) => items.map((i) => i.id);
const withFilter = (filter: Partial<DiaryFilter>) => filterNotes(notes, { ...EMPTY_DIARY_FILTER, ...filter }, options);

describe("filterNotes", () => {
    it("returns the same array for an empty filter", () => {
        expect(filterNotes(notes, EMPTY_DIARY_FILTER, options)).toBe(notes);
    });

    it("keeps the last 7 local days, today included", () => {
        expect(ids(withFilter({ period: "week" }))).toEqual(["today", "weekStart"]);
    });

    it("keeps the days of a custom period, both ends included", () => {
        const range = { from: "2026-11-27", to: "2026-11-28" };
        expect(ids(withFilter({ period: "custom", range }))).toEqual(["weekStart", "weekAgo"]);
        expect(ids(withFilter({ period: "custom", range: { from: "2026-06-01", to: "2026-06-01" } }))).toEqual(["old"]);
    });

    it("leaves an open side of a custom period unlimited", () => {
        expect(ids(withFilter({ period: "custom", range: { from: "2026-11-28", to: null } }))).toEqual(["today", "weekStart"]);
        expect(ids(withFilter({ period: "custom", range: { from: null, to: "2026-11-27" } }))).toEqual(["weekAgo", "old"]);
        expect(withFilter({ period: "custom", range: { from: null, to: null } })).toBe(notes);
    });

    it("ignores the range of a preset period and a custom period without days", () => {
        const range = { from: "2026-06-01", to: "2026-06-01" };
        expect(ids(withFilter({ period: "week", range }))).toEqual(["today", "weekStart"]);
        expect(withFilter({ period: "custom", range: null })).toBe(notes);
    });

    it("matches notes with any of the selected symptoms", () => {
        expect(ids(withFilter({ symptomIds: ["s2"] }))).toEqual(["weekStart", "old"]);
        expect(ids(withFilter({ symptomIds: ["s1", "s2"] }))).toEqual(["today", "weekStart", "old"]);
    });

    it("matches notes without symptoms by the special id", () => {
        expect(ids(withFilter({ symptomIds: [NO_SYMPTOMS_ID] }))).toEqual(["weekAgo"]);
        expect(ids(withFilter({ symptomIds: [NO_SYMPTOMS_ID, "s1"] }))).toEqual(["today", "weekAgo", "old"]);
    });

    it("searches the comment ignoring case and surrounding spaces", () => {
        expect(ids(withFilter({ query: "  WALK " }))).toEqual(["today"]);
        expect(ids(withFilter({ query: "nothing like this" }))).toEqual([]);
    });

    it("searches symptom names, both stored and shown", () => {
        expect(ids(withFilter({ query: "nause" }))).toEqual(["weekStart", "old"]);
        expect(ids(withFilter({ query: "головная" }))).toEqual(["today", "old"]);
        expect(ids(withFilter({ query: "headache" }))).toEqual(["today", "old"]);
    });

    it("finds notes without symptoms by their label", () => {
        expect(ids(withFilter({ query: "без симпт" }))).toEqual(["weekAgo"]);
    });

    it("does not search the date", () => {
        expect(ids(withFilter({ query: "2026" }))).toEqual([]);
    });

    it("combines criteria", () => {
        expect(ids(withFilter({ period: "week", symptomIds: ["s1"], query: "walk" }))).toEqual(["today"]);
        expect(ids(withFilter({ period: "week", query: "sleep" }))).toEqual([]);
    });
});

describe("getPeriodRange", () => {
    it("is null for all time", () => {
        expect(getPeriodRange("all", null, now)).toBeNull();
    });

    it("ends today for presets", () => {
        expect(getPeriodRange("month", null, now)).toEqual({ from: "2026-11-05", to: "2026-12-04" });
    });
});

describe("normalizeDayRange", () => {
    it("keeps open sides, swaps reversed days, is null without days", () => {
        expect(normalizeDayRange(new Date(2026, 10, 30, 15), new Date(2026, 10, 2))).toEqual({ from: "2026-11-02", to: "2026-11-30" });
        expect(normalizeDayRange("2026-11-02", null)).toEqual({ from: "2026-11-02", to: null });
        expect(normalizeDayRange(null, "2026-11-30")).toEqual({ from: null, to: "2026-11-30" });
        expect(normalizeDayRange(null, null)).toBeNull();
    });
});

describe("formatDayRange", () => {
    const texts = { since: (d: string) => `since ${d}`, until: (d: string) => `until ${d}` };

    it("formats both ends, one date for a single day, and open sides", () => {
        expect(formatDayRange({ from: "2026-11-02", to: "2026-11-30" }, texts)).toBe("02/11/2026 – 30/11/2026");
        expect(formatDayRange({ from: "2026-11-02", to: "2026-11-02" }, texts)).toBe("02/11/2026");
        expect(formatDayRange({ from: "2026-11-02", to: null }, texts)).toBe("since 02/11/2026");
        expect(formatDayRange({ from: null, to: "2026-11-30" }, texts)).toBe("until 30/11/2026");
    });
});

describe("collectNoteSymptoms", () => {
    it("lists symptoms of the notes, most frequent first, with notes without symptoms", () => {
        const result = collectNoteSymptoms([
            note("a", now, [nausea]),
            note("b", now, [headache, nausea]),
            note("c", now, []),
        ]);

        expect(result.map((o) => [o.id, o.count])).toEqual([["s2", 2], ["s1", 1], [NO_SYMPTOMS_ID, 1]]);
    });
});

describe("pickShownSymptoms", () => {
    const all = ["a", "b", "c", "d"].map((id, i) => ({ id, name: id, count: 10 - i }));

    it("shows the most frequent ones and every selected one", () => {
        expect(pickShownSymptoms(all, [], 2).map((o) => o.id)).toEqual(["a", "b"]);
        expect(pickShownSymptoms(all, ["d"], 2).map((o) => o.id)).toEqual(["a", "b", "d"]);
    });
});

describe("searchSymptomOptions", () => {
    const all = [
        { id: "s1", name: "headache", code: "headache", count: 2 },
        { id: "s2", name: "Nausea", count: 1 },
    ];
    const getLabel = (o: { code?: string; name: string }) => labels[o.code ?? ""] ?? o.name;

    it("matches the shown and the stored name", () => {
        expect(searchSymptomOptions(all, "голов", getLabel).map((o) => o.id)).toEqual(["s1"]);
        expect(searchSymptomOptions(all, "NAU", getLabel).map((o) => o.id)).toEqual(["s2"]);
        expect(searchSymptomOptions(all, " ", getLabel)).toBe(all);
    });
});
