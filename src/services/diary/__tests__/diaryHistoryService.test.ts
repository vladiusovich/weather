import DiaryHistoryService from "../diaryHistoryService";

const record = (id: string, date: string, links: { id: string; name: string; isHidden: boolean; strengthOfPain: number }[] = []) => ({
    id,
    date,
    comment: null,
    diaryHistoryRecordsToSymptoms: links.map(({ strengthOfPain, ...symptom }) => ({
        diaryHistoryRecordId: id,
        symptomId: symptom.id,
        strengthOfPain,
        symptom,
    })),
});

const createService = (records: ReturnType<typeof record>[]) =>
    new DiaryHistoryService({ diaryHistoryRepository: { getAll: async () => records } } as any);

describe("DiaryHistoryService", () => {
    it("turns DB rows into notes without the columns and links a note doesn't have", async () => {
        const diaryHistoryService = createService([
            record("n1", "2026-12-01T10:00:00.000Z", [{ id: "s1", name: "Headache", isHidden: true, strengthOfPain: 4 }]),
        ]);

        expect(await diaryHistoryService.getHistory()).toEqual([{
            id: "n1",
            date: "2026-12-01T10:00:00.000Z",
            comment: null,
            symptoms: [{ id: "s1", name: "Headache", strengthOfPain: 4 }],
        }]);
    });

    it("puts the newest note first and keeps notes without symptoms", async () => {
        const diaryHistoryService = createService([
            record("old", "2026-11-30T10:00:00.000Z"),
            record("new", "2026-12-02T10:00:00.000Z"),
            record("middle", "2026-12-01T10:00:00.000Z"),
        ]);

        const notes = await diaryHistoryService.getHistory();

        expect(notes.map((n) => n.id)).toEqual(["new", "middle", "old"]);
        expect(notes[0].symptoms).toEqual([]);
    });
});
