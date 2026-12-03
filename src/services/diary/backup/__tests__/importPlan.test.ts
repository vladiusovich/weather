import { buildImportPlan } from "../importPlan";
import { CurrentBackupData } from "../format/types";
import { DiarySnapshot } from "@db/repositories/diaryBackupRepository";

const data = (): CurrentBackupData => ({
    symptoms: [
        { id: "f-head", name: "Headache", isHidden: false },
        { id: "f-knee", name: "Knee pain", isHidden: true },
    ],
    notes: [
        { id: "n1", date: "2026-11-28", comment: "rain", symptoms: [{ symptomId: "f-head", strength: 6 }] },
        { id: "n2", date: "2026-11-29", comment: null, symptoms: [] },
        {
            id: "n3",
            date: "2026-11-30",
            comment: null,
            symptoms: [{ symptomId: "f-head", strength: 2 }, { symptomId: "f-knee", strength: 7 }],
        },
    ],
});

const emptyDiary: DiarySnapshot = { symptoms: [], noteIds: [] };

describe("buildImportPlan", () => {
    it("adds everything into an empty diary, keeping the file's ids", () => {
        const { rows, result } = buildImportPlan(data(), emptyDiary);

        expect(result).toEqual({ totalNotes: 3, addedNotes: 3, skippedNotes: 0, addedSymptoms: 2 });
        expect(rows.symptoms).toEqual([
            { id: "f-head", name: "Headache", isHidden: false },
            { id: "f-knee", name: "Knee pain", isHidden: true },
        ]);
        expect(rows.notes[2]).toEqual({
            id: "n3",
            date: "2026-11-30",
            comment: null,
            links: [{ symptomId: "f-head", strengthOfPain: 2 }, { symptomId: "f-knee", strengthOfPain: 7 }],
        });
    });

    it("skips notes the diary already has and leaves them untouched", () => {
        const { rows, result } = buildImportPlan(data(), { symptoms: [], noteIds: ["n1", "n3"] });

        expect(result).toMatchObject({ addedNotes: 1, skippedNotes: 2 });
        expect(rows.notes.map((n) => n.id)).toEqual(["n2"]);
    });

    it("imports nothing when the same file is imported again", () => {
        const first = buildImportPlan(data(), emptyDiary);
        const after: DiarySnapshot = {
            symptoms: first.rows.symptoms,
            noteIds: first.rows.notes.map((n) => n.id),
        };

        const { rows, result } = buildImportPlan(data(), after);

        expect(result).toEqual({ totalNotes: 3, addedNotes: 0, skippedNotes: 3, addedSymptoms: 0 });
        expect(rows).toEqual({ symptoms: [], notes: [] });
    });

    it("matches a symptom by id even if it was renamed since", () => {
        const { rows } = buildImportPlan(data(), {
            symptoms: [{ id: "f-head", name: "Migraine-like headache", isHidden: false }],
            noteIds: [],
        });

        expect(rows.symptoms.map((s) => s.id)).toEqual(["f-knee"]);
        expect(rows.notes[0].links).toEqual([{ symptomId: "f-head", strengthOfPain: 6 }]);
    });

    it("on a new phone matches symptoms by name, since the default ones get new ids", () => {
        const { rows, result } = buildImportPlan(data(), {
            symptoms: [{ id: "local-head", name: "  headache", isHidden: false }],
            noteIds: [],
        });

        expect(result.addedSymptoms).toBe(1);
        expect(rows.symptoms.map((s) => s.id)).toEqual(["f-knee"]);
        expect(rows.notes[0].links).toEqual([{ symptomId: "local-head", strengthOfPain: 6 }]);
        expect(rows.notes[2].links).toEqual([
            { symptomId: "local-head", strengthOfPain: 2 },
            { symptomId: "f-knee", strengthOfPain: 7 },
        ]);
    });

    it("doesn't change existing symptoms (e.g. their visibility)", () => {
        const { rows } = buildImportPlan(data(), {
            symptoms: [{ id: "f-knee", name: "Knee pain", isHidden: false }],
            noteIds: [],
        });

        expect(rows.symptoms.map((s) => s.id)).toEqual(["f-head"]);
    });

    it("keeps one link when two file symptoms land on the same local one", () => {
        const file: CurrentBackupData = {
            symptoms: [{ id: "a", name: "Headache", isHidden: false }, { id: "b", name: "HEADACHE", isHidden: false }],
            notes: [{
                id: "n1",
                date: "2026-11-28",
                comment: null,
                symptoms: [{ symptomId: "a", strength: 3 }, { symptomId: "b", strength: 8 }],
            }],
        };

        const { rows } = buildImportPlan(file, emptyDiary);

        expect(rows.symptoms.map((s) => s.id)).toEqual(["a"]);
        expect(rows.notes[0].links).toEqual([{ symptomId: "a", strengthOfPain: 3 }]);
    });

    it("adds a note repeated in the file only once", () => {
        const file = data();
        file.notes.push({ ...file.notes[0], comment: "duplicate" });

        const { rows, result } = buildImportPlan(file, emptyDiary);

        expect(result).toMatchObject({ totalNotes: 4, addedNotes: 3, skippedNotes: 1 });
        expect(rows.notes.find((n) => n.id === "n1")?.comment).toBe("rain");
    });
});
