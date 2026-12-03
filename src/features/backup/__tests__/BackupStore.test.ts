import BackupStore from "../store/BackupStore";
import { BackupError } from "@services/diary/backup/format/backupError";
import * as files from "../service/backupFile";
import { waitForPaint } from "@utils/promise.helper";

jest.mock("@utils/promise.helper", () => ({ waitForPaint: jest.fn(async () => {}) }));

jest.mock("../service/backupFile", () => ({
    buildBackupFileName: jest.fn(() => "weathersense-diary-2026-12-03.json"),
    createBackupFile: jest.fn(async () => ({ uri: "file:///cache/backup.json" })),
    downloadBackupOnWeb: jest.fn(),
    isWebBackup: jest.fn(() => false),
    pickBackupFile: jest.fn(),
    saveBackupFile: jest.fn(async () => true),
    shareBackupFile: jest.fn(),
}));

const mocked = files as jest.Mocked<typeof files>;

const summary = { totalNotes: 3, addedNotes: 2, skippedNotes: 1, addedSymptoms: 0 };
const backup = { format: "weathersense-diary", formatVersion: 1, exportedAt: "", data: { symptoms: [], notes: [] } };

const makeStore = (notes: unknown[] = [{ id: "n1" }], isLoaded = true) => {
    const appStore = {
        diary: {
            history: { data: notes, isLoaded, fetch: jest.fn(async () => {}), notify: jest.fn() },
            symptoms: { fetch: jest.fn(async () => {}) },
        },
    };
    const service = {
        createBackup: jest.fn(async () => backup),
        serialize: jest.fn(() => "{}"),
        parse: jest.fn(() => backup),
        previewImport: jest.fn(async () => summary),
        importBackup: jest.fn(async () => summary),
    };

    return { store: new BackupStore(appStore as any, service as any), appStore, service };
};

beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "warn").mockImplementation(() => {});
});

describe("diary state", () => {
    it("counts notes and tells an empty diary only once it is loaded", () => {
        expect(makeStore([{}, {}]).store.notesCount).toBe(2);
        expect(makeStore([], true).store.isDiaryEmpty).toBe(true);
        expect(makeStore([], false).store.isDiaryEmpty).toBe(false);
    });

    it("loads the diary only when it isn't loaded yet", () => {
        const loaded = makeStore([], true);
        const notLoaded = makeStore([], false);

        loaded.store.loadDiary();
        notLoaded.store.loadDiary();

        expect(loaded.appStore.diary.history.fetch).not.toHaveBeenCalled();
        expect(notLoaded.appStore.diary.history.fetch).toHaveBeenCalled();
    });
});

describe("export", () => {
    it("saves the file and reports its name", async () => {
        const { store } = makeStore();

        const running = store.export("save", "Title");
        expect(store.exporting).toBe("save");
        await running;

        expect(mocked.createBackupFile).toHaveBeenCalledWith("{}", "weathersense-diary-2026-12-03.json");
        expect(store.exportResult).toEqual({ kind: "saved", fileName: "weathersense-diary-2026-12-03.json" });
        expect(store.exporting).toBeNull();
    });

    it("reports nothing when the folder picker was closed", async () => {
        mocked.saveBackupFile.mockResolvedValueOnce(false);
        const { store } = makeStore();

        await store.export("save", "Title");

        expect(store.exportResult).toBeNull();
    });

    it("shares with the given title", async () => {
        const { store } = makeStore();

        await store.export("share", "Diary backup");

        expect(mocked.shareBackupFile).toHaveBeenCalledWith({ uri: "file:///cache/backup.json" }, "Diary backup");
        expect(mocked.saveBackupFile).not.toHaveBeenCalled();
    });

    it("downloads on the web", async () => {
        mocked.isWebBackup.mockReturnValueOnce(true);
        const { store } = makeStore();

        await store.export("share", "Title");

        expect(mocked.downloadBackupOnWeb).toHaveBeenCalledWith("{}", "weathersense-diary-2026-12-03.json");
        expect(mocked.createBackupFile).not.toHaveBeenCalled();
    });

    it("reports a failure", async () => {
        mocked.createBackupFile.mockRejectedValueOnce(new Error("disk full"));
        const { store } = makeStore();

        await store.export("save", "Title");

        expect(store.exportResult).toEqual({ kind: "error" });
        expect(store.exporting).toBeNull();
    });
});

describe("import", () => {
    it("shows a preview of the picked file", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, service } = makeStore();

        const running = store.chooseFile();
        expect(store.importState.kind).toBe("reading");
        await running;

        expect(service.parse).toHaveBeenCalledWith("{...}");
        expect(store.importState).toEqual({ kind: "preview", backup, summary });
    });

    it("goes back to idle when the picker was closed", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce(null);
        const { store } = makeStore();

        await store.chooseFile();

        expect(store.importState).toEqual({ kind: "idle" });
    });

    it("shows why a file can't be imported", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, service } = makeStore();
        service.parse.mockImplementationOnce(() => {
            throw new BackupError("newerVersion", "v2");
        });

        await store.chooseFile();

        expect(store.importState).toEqual({ kind: "error", code: "newerVersion" });
    });

    it("imports after confirmation and reloads the diary", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, service, appStore } = makeStore();
        await store.chooseFile();

        const running = store.confirmImport();
        expect(store.importState.kind).toBe("importing");
        await running;

        expect(service.importBackup).toHaveBeenCalledWith(backup);
        expect(store.importState).toEqual({ kind: "done", summary });
        expect(appStore.diary.history.fetch).toHaveBeenCalled();
        expect(appStore.diary.symptoms.fetch).toHaveBeenCalled();
    });

    it("keeps the success when only the reload fails", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, appStore } = makeStore();
        appStore.diary.history.fetch.mockRejectedValueOnce(new Error("db"));
        await store.chooseFile();

        await store.confirmImport();

        expect(store.importState).toEqual({ kind: "done", summary });
    });

    it("lets the spinner reach the screen before the blocking import starts", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, service } = makeStore();
        const calls: string[] = [];
        (waitForPaint as jest.Mock).mockImplementationOnce(async () => {
            calls.push(`paint while ${store.importState.kind}`);
        });
        service.importBackup.mockImplementationOnce(async () => {
            calls.push("import");
            return summary;
        });
        await store.chooseFile();

        await store.confirmImport();

        expect(calls).toEqual(["paint while importing", "import"]);
    });

    describe("result notice in the diary", () => {
        const importFile = async (setup?: (ctx: ReturnType<typeof makeStore>) => void) => {
            mocked.pickBackupFile.mockResolvedValueOnce("{...}");
            const ctx = makeStore();
            setup?.(ctx);
            await ctx.store.chooseFile();
            const running = ctx.store.confirmImport();
            return { ...ctx, running };
        };

        it("is shown when the user left the screen during the import", async () => {
            const { store, appStore, running } = await importFile();
            store.setScreenOpen(false);
            await running;

            expect(appStore.diary.history.notify).toHaveBeenCalledWith("imported", 2);
        });

        it("is not shown while the screen is open: it shows the result itself", async () => {
            const { appStore, running } = await importFile();
            await running;

            expect(appStore.diary.history.notify).not.toHaveBeenCalled();
        });

        it("is not shown when nothing was added", async () => {
            const { store, appStore, running } = await importFile(({ service }) => {
                service.importBackup.mockResolvedValueOnce({ ...summary, addedNotes: 0, skippedNotes: 3 });
            });
            store.setScreenOpen(false);
            await running;

            expect(appStore.diary.history.notify).not.toHaveBeenCalled();
        });

        it("is not shown when the import failed", async () => {
            const { store, appStore, running } = await importFile(({ service }) => {
                service.importBackup.mockRejectedValueOnce(new Error("constraint failed"));
            });
            store.setScreenOpen(false);
            await running;

            expect(appStore.diary.history.notify).not.toHaveBeenCalled();
        });
    });

    it("reports a failed import", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, service } = makeStore();
        service.importBackup.mockRejectedValueOnce(new Error("constraint failed"));
        await store.chooseFile();

        await store.confirmImport();

        expect(store.importState).toEqual({ kind: "error", code: "unknown" });
    });

    it("does nothing on confirm without a preview, and cancel returns to idle", async () => {
        mocked.pickBackupFile.mockResolvedValueOnce("{...}");
        const { store, service } = makeStore();

        await store.confirmImport();
        expect(service.importBackup).not.toHaveBeenCalled();

        await store.chooseFile();
        store.cancelImport();
        expect(store.importState).toEqual({ kind: "idle" });
    });
});
