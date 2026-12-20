import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import { symptoms } from "../../schema";
import { DiaryHistoryRepository } from "../diaryHistoryRepository";
import { createTestDb, TestSqlite } from "../../testing/testDb";

const headache = { id: "s1", name: "Headache", strengthOfPain: 3 };
const fatigue = { id: "s2", name: "Fatigue", strengthOfPain: 7 };

const note = (data: Partial<DiaryHistoryItem> = {}): DiaryHistoryItem => ({
    id: "",
    date: "2026-11-01T10:00:00.000Z",
    comment: "before",
    symptoms: [headache],
    ...data,
});

describe("DiaryHistoryRepository", () => {
    let sqlite: TestSqlite;
    let diaryHistoryRepository: DiaryHistoryRepository;

    beforeEach(async () => {
        const testDb = await createTestDb();
        sqlite = testDb.sqlite;
        diaryHistoryRepository = new DiaryHistoryRepository(testDb.db);
        await testDb.db.insert(symptoms).values([headache, fatigue].map(({ id, name }) => ({ id, name })));
    });

    afterEach(() => sqlite.close());

    const getNotes = async () => (await diaryHistoryRepository.getAll()).map((record) => ({
        id: record.id,
        comment: record.comment,
        symptoms: record.diaryHistoryRecordsToSymptoms.map((link) => [link.symptomId, link.strengthOfPain]),
    }));

    /** Makes one kind of write fail, like a full disk or a locked DB would */
    const failOn = (operation: "INSERT" | "DELETE", table: string) => sqlite.exec(
        `CREATE TRIGGER fail BEFORE ${operation} ON "${table}" BEGIN SELECT RAISE(ABORT, 'disk is full'); END`,
    );

    const countRows = (table: string) => sqlite.prepare(`SELECT * FROM "${table}"`).all().length;

    it("creates, updates and deletes a note with its symptoms", async () => {
        const id = await diaryHistoryRepository.create(note());
        expect(await getNotes()).toEqual([{ id, comment: "before", symptoms: [["s1", 3]] }]);

        await diaryHistoryRepository.update(note({ id, comment: "after", symptoms: [fatigue] }));
        expect(await getNotes()).toEqual([{ id, comment: "after", symptoms: [["s2", 7]] }]);

        await diaryHistoryRepository.delete(id);
        expect(await getNotes()).toEqual([]);
        expect(countRows("diaryHistoryRecords_to_symptoms")).toBe(0);
    });

    it("saves a note without symptoms", async () => {
        const id = await diaryHistoryRepository.create(note({ symptoms: [] }));

        expect(await getNotes()).toEqual([{ id, comment: "before", symptoms: [] }]);
    });

    describe("createRange", () => {
        const items = ["a", "b", "c"].map((id) => note({ id }));

        it("adds the notes to the existing ones, in several chunks", async () => {
            await diaryHistoryRepository.create(note());

            await diaryHistoryRepository.createRange(items, { chunkSize: 2 });

            expect(countRows("diaryHistoryRecords")).toBe(4);
            expect(countRows("diaryHistoryRecords_to_symptoms")).toBe(4);
        });

        it("replaces the existing notes with `clear`", async () => {
            await diaryHistoryRepository.create(note());

            await diaryHistoryRepository.createRange(items, { clear: true });

            expect((await getNotes()).map(({ id }) => id).sort()).toEqual(["a", "b", "c"]);
        });
    });

    it("deletes every note", async () => {
        await diaryHistoryRepository.create(note());

        await diaryHistoryRepository.deleteAll();

        expect(countRows("diaryHistoryRecords")).toBe(0);
        expect(countRows("diaryHistoryRecords_to_symptoms")).toBe(0);
    });

    describe("leaves the diary as it was when a write fails halfway", () => {
        it("create: no note without its symptoms", async () => {
            failOn("INSERT", "diaryHistoryRecords_to_symptoms");

            await expect(diaryHistoryRepository.create(note())).rejects.toThrow();

            expect(await getNotes()).toEqual([]);
        });

        it("update: the note keeps its old text and symptoms", async () => {
            const id = await diaryHistoryRepository.create(note());
            failOn("INSERT", "diaryHistoryRecords_to_symptoms");

            await expect(
                diaryHistoryRepository.update(note({ id, comment: "after", symptoms: [fatigue] })),
            ).rejects.toThrow();

            expect(await getNotes()).toEqual([{ id, comment: "before", symptoms: [["s1", 3]] }]);
        });

        it("delete: the note keeps its symptoms", async () => {
            const id = await diaryHistoryRepository.create(note());
            failOn("DELETE", "diaryHistoryRecords");

            await expect(diaryHistoryRepository.delete(id)).rejects.toThrow();

            expect(await getNotes()).toEqual([{ id, comment: "before", symptoms: [["s1", 3]] }]);
        });

        it("createRange with `clear`: the old notes are not wiped", async () => {
            const id = await diaryHistoryRepository.create(note());
            failOn("INSERT", "diaryHistoryRecords_to_symptoms");

            await expect(
                diaryHistoryRepository.createRange([note({ id: "a" })], { clear: true }),
            ).rejects.toThrow();

            expect(await getNotes()).toEqual([{ id, comment: "before", symptoms: [["s1", 3]] }]);
        });
    });
});
