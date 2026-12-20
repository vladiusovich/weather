import DiaryHistoryStore from "../DiaryHistoryStore";

type TestNote = { id: string; date: string; comment?: string; symptoms: [] };

const note = (id: string, date = "2026-11-01T10:00:00Z"): TestNote => ({ id, date, symptoms: [] });

/** addNote/updateNote/deleteNote start the refetch without awaiting it */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const makeService = (notes: TestNote[] = [note("a"), note("b")]) => {
    const service: { saved: TestNote[]; [key: string]: any } = {
        saved: notes,
        getHistory: jest.fn(async () => service.saved),
        addNote: jest.fn(async (item: TestNote) => {
            service.saved = [...service.saved, item];
        }),
        updateNote: jest.fn(async (item: TestNote) => {
            service.saved = service.saved.map((n) => (n.id === item.id ? item : n));
        }),
        deleteNote: jest.fn(async (id: string) => {
            service.saved = service.saved.filter((n) => n.id !== id);
        }),
    };
    return service;
};

const ids = (diaryHistoryStore: DiaryHistoryStore) => diaryHistoryStore.data.map((n) => n.id);

describe("DiaryHistoryStore", () => {
    let warn: jest.SpyInstance;

    beforeEach(() => {
        warn = jest.spyOn(console, "warn").mockImplementation(() => { });
    });

    afterEach(() => {
        warn.mockRestore();
    });

    describe("fetch", () => {
        it("loads the history and marks it as loaded", async () => {
            const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);
            expect(diaryHistoryStore.isLoaded).toBe(false);

            const pending = diaryHistoryStore.fetch();
            expect(diaryHistoryStore.isLoading).toBe(true);

            await pending;
            expect(ids(diaryHistoryStore)).toEqual(["a", "b"]);
            expect(diaryHistoryStore.isLoading).toBe(false);
            expect(diaryHistoryStore.isLoaded).toBe(true);
        });

        it("stops loading and keeps the old data when the request fails", async () => {
            const service = makeService();
            const diaryHistoryStore = new DiaryHistoryStore(service as any);
            await diaryHistoryStore.fetch();

            const error = new Error("db is locked");
            service.getHistory.mockRejectedValueOnce(error);
            await diaryHistoryStore.fetch();

            expect(diaryHistoryStore.error).toBe(error);
            expect(ids(diaryHistoryStore)).toEqual(["a", "b"]);
            expect(diaryHistoryStore.isLoading).toBe(false);
            expect(diaryHistoryStore.isLoaded).toBe(true);
        });

        it("does not pass a failed first load off as an empty diary", async () => {
            const service = makeService();
            service.getHistory.mockRejectedValueOnce(new Error("db is locked"));
            const diaryHistoryStore = new DiaryHistoryStore(service as any);

            await diaryHistoryStore.fetch();

            expect(diaryHistoryStore.error).not.toBeNull();
            expect(diaryHistoryStore.isLoading).toBe(false);
            expect(diaryHistoryStore.isLoaded).toBe(false);
        });

        it("clears the error when a retry succeeds", async () => {
            const service = makeService();
            service.getHistory.mockRejectedValueOnce(new Error("db is locked"));
            const diaryHistoryStore = new DiaryHistoryStore(service as any);
            await diaryHistoryStore.fetch();

            await diaryHistoryStore.fetch();

            expect(diaryHistoryStore.error).toBeNull();
            expect(diaryHistoryStore.isLoaded).toBe(true);
            expect(ids(diaryHistoryStore)).toEqual(["a", "b"]);
        });
    });

    describe("addNote / updateNote", () => {
        it("saves a new note and reloads the list", async () => {
            const service = makeService();
            const diaryHistoryStore = new DiaryHistoryStore(service as any);
            await diaryHistoryStore.fetch();

            await diaryHistoryStore.addNote(note("c") as any);
            await flushPromises();

            expect(service.addNote).toHaveBeenCalledWith(expect.objectContaining({ id: "c" }));
            expect(ids(diaryHistoryStore)).toEqual(["a", "b", "c"]);
        });

        it("saves an edited note and reloads the list", async () => {
            const service = makeService();
            const diaryHistoryStore = new DiaryHistoryStore(service as any);
            await diaryHistoryStore.fetch();

            await diaryHistoryStore.updateNote({ ...note("a"), comment: "edited" } as any);
            await flushPromises();

            expect(service.updateNote).toHaveBeenCalledTimes(1);
            expect(diaryHistoryStore.getById("a")?.comment).toBe("edited");
        });

        it("does not reload the list when saving fails", async () => {
            const service = makeService();
            service.addNote.mockRejectedValueOnce(new Error("constraint failed"));
            const diaryHistoryStore = new DiaryHistoryStore(service as any);
            await diaryHistoryStore.fetch();
            service.getHistory.mockClear();

            await expect(diaryHistoryStore.addNote(note("c") as any)).rejects.toThrow("constraint failed");

            expect(service.getHistory).not.toHaveBeenCalled();
            expect(ids(diaryHistoryStore)).toEqual(["a", "b"]);
        });
    });

    describe("deleteNote", () => {
        it("removes the note from the list before the delete finishes", async () => {
            const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);
            await diaryHistoryStore.fetch();

            const pending = diaryHistoryStore.deleteNote("a");
            expect(ids(diaryHistoryStore)).toEqual(["b"]);

            await pending;
            await flushPromises();
            expect(ids(diaryHistoryStore)).toEqual(["b"]);
        });

        it("shows the 'deleted' notice after a successful delete", async () => {
            const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);
            await diaryHistoryStore.fetch();

            await diaryHistoryStore.deleteNote("a");

            expect(diaryHistoryStore.notice?.kind).toBe("deleted");
        });

        it("brings the note back and says so when the delete fails", async () => {
            const service = makeService();
            service.deleteNote.mockRejectedValueOnce(new Error("db is locked"));
            const diaryHistoryStore = new DiaryHistoryStore(service as any);
            await diaryHistoryStore.fetch();

            await diaryHistoryStore.deleteNote("a");
            await flushPromises();

            expect(ids(diaryHistoryStore)).toEqual(["a", "b"]);
            expect(diaryHistoryStore.notice?.kind).toBe("deleteFailed");
        });
    });

    describe("notice", () => {
        it("gives every notice a new id, so the same kind twice in a row is shown again", () => {
            const now = jest.spyOn(Date, "now");
            const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);

            now.mockReturnValueOnce(1);
            diaryHistoryStore.notify("created");
            const first = diaryHistoryStore.notice;

            now.mockReturnValueOnce(2);
            diaryHistoryStore.notify("created");

            expect(diaryHistoryStore.notice).not.toBe(first);
            expect(diaryHistoryStore.notice?.id).not.toBe(first?.id);
            now.mockRestore();
        });

        it("carries a count for notices about several notes", () => {
            const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);

            diaryHistoryStore.notify("imported", 12);

            expect(diaryHistoryStore.notice).toMatchObject({ kind: "imported", count: 12 });
        });

        it("clears the notice", () => {
            const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);
            diaryHistoryStore.notify("updated");

            diaryHistoryStore.clearNotice();

            expect(diaryHistoryStore.notice).toBeNull();
        });
    });

    it("finds a note by id", async () => {
        const diaryHistoryStore = new DiaryHistoryStore(makeService() as any);
        await diaryHistoryStore.fetch();

        expect(diaryHistoryStore.getById("b")?.id).toBe("b");
        expect(diaryHistoryStore.getById("missing")).toBeUndefined();
    });
});
