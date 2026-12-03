import DiaryBackupService from "../diaryBackupService";
import { DiarySnapshot } from "@db/repositories/diaryBackupRepository";
import { CurrentBackup } from "../format/types";

const makeUnitOfWork = (snapshot: DiarySnapshot) => ({
    symptomRepository: {
        getAll: jest.fn(async () => [{ id: "s1", name: "Headache", isHidden: false }]),
    },
    diaryHistoryRepository: {
        getAll: jest.fn(async () => [
            {
                id: "n2",
                date: "2026-11-29T10:00:00.000Z",
                comment: null,
                diaryHistoryRecordsToSymptoms: [],
            },
            {
                id: "n1",
                date: "2026-11-28T10:00:00.000Z",
                comment: "rain",
                diaryHistoryRecordsToSymptoms: [{ diaryHistoryRecordId: "n1", symptomId: "s1", strengthOfPain: 5, symptom: {} }],
            },
        ]),
    },
    diaryBackupRepository: {
        getSnapshot: jest.fn(async () => snapshot),
        importInTransaction: jest.fn((plan: (s: DiarySnapshot) => { result: unknown }) => plan(snapshot).result),
    },
});

describe("DiaryBackupService", () => {
    it("creates a backup of all notes, oldest first", async () => {
        const uow = makeUnitOfWork({ symptoms: [], noteIds: [] });
        const service = new DiaryBackupService(uow as any, "2.0.0");

        const backup = await service.createBackup(new Date("2026-12-03T10:00:00.000Z"));

        expect(backup).toEqual({
            format: "weathersense-diary",
            formatVersion: 1,
            exportedAt: "2026-12-03T10:00:00.000Z",
            appVersion: "2.0.0",
            data: {
                symptoms: [{ id: "s1", name: "Headache", isHidden: false }],
                notes: [
                    { id: "n1", date: "2026-11-28T10:00:00.000Z", comment: "rain", symptoms: [{ symptomId: "s1", strength: 5 }] },
                    { id: "n2", date: "2026-11-29T10:00:00.000Z", comment: null, symptoms: [] },
                ],
            },
        });
    });

    it("previews and imports against what the diary has", async () => {
        const uow = makeUnitOfWork({ symptoms: [{ id: "s1", name: "Headache", isHidden: false }], noteIds: ["n1"] });
        const service = new DiaryBackupService(uow as any);
        const backup: CurrentBackup = service.parse(service.serialize(await service.createBackup()));

        const expected = { totalNotes: 2, addedNotes: 1, skippedNotes: 1, addedSymptoms: 0 };
        await expect(service.previewImport(backup)).resolves.toEqual(expected);
        await expect(service.importBackup(backup)).resolves.toEqual(expected);
        expect(uow.diaryBackupRepository.importInTransaction).toHaveBeenCalledTimes(1);
    });
});
