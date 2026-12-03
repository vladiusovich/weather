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

const ids = (store: DiaryHistoryStore) => store.data.map((n) => n.id);

describe("DiaryHistoryStore", () => {
    describe("fetch", () => {
        it("loads the history and marks it as loaded", async () => {
            const store = new DiaryHistoryStore(makeService() as any);
            expect(store.isLoaded).toBe(false);

            const pending = store.fetch();
            expect(store.isLoading).toBe(true);

            await pending;
            expect(ids(store)).toEqual(["a", "b"]);
            expect(store.isLoading).toBe(false);
            expect(store.isLoaded).toBe(true);
        });

        it("stops loading and keeps the old data when the request fails", async () => {
            const service = makeService();
            const store = new DiaryHistoryStore(service as any);
            await store.fetch();

            service.getHistory.mockRejectedValueOnce(new Error("db is locked"));
            await expect(store.fetch()).rejects.toThrow("db is locked");

            expect(ids(store)).toEqual(["a", "b"]);
            expect(store.isLoading).toBe(false);
            expect(store.isLoaded).toBe(true);
        });

        it("marks the first load as finished even when it fails, so the UI leaves the skeleton", async () => {
            const service = makeService();
            service.getHistory.mockRejectedValueOnce(new Error("db is locked"));
            const store = new DiaryHistoryStore(service as any);

            await expect(store.fetch()).rejects.toThrow();

            expect(store.data).toEqual([]);
            expect(store.isLoaded).toBe(true);
        });
    });

    describe("addNote / updateNote", () => {
        it("saves a new note and reloads the list", async () => {
            const service = makeService();
            const store = new DiaryHistoryStore(service as any);
            await store.fetch();

            await store.addNote(note("c") as any);
            await flushPromises();

            expect(service.addNote).toHaveBeenCalledWith(expect.objectContaining({ id: "c" }));
            expect(ids(store)).toEqual(["a", "b", "c"]);
        });

        it("saves an edited note and reloads the list", async () => {
            const service = makeService();
            const store = new DiaryHistoryStore(service as any);
            await store.fetch();

            await store.updateNote({ ...note("a"), comment: "edited" } as any);
            await flushPromises();

            expect(service.updateNote).toHaveBeenCalledTimes(1);
            expect(store.getById("a")?.comment).toBe("edited");
        });

        it("does not reload the list when saving fails", async () => {
            const service = makeService();
            service.addNote.mockRejectedValueOnce(new Error("constraint failed"));
            const store = new DiaryHistoryStore(service as any);
            await store.fetch();
            service.getHistory.mockClear();

            await expect(store.addNote(note("c") as any)).rejects.toThrow("constraint failed");

            expect(service.getHistory).not.toHaveBeenCalled();
            expect(ids(store)).toEqual(["a", "b"]);
        });
    });

    describe("deleteNote", () => {
        it("removes the note from the list before the delete finishes", async () => {
            const store = new DiaryHistoryStore(makeService() as any);
            await store.fetch();

            const pending = store.deleteNote("a");
            expect(ids(store)).toEqual(["b"]);

            await pending;
            await flushPromises();
            expect(ids(store)).toEqual(["b"]);
        });

        it("shows the 'deleted' notice after a successful delete", async () => {
            const store = new DiaryHistoryStore(makeService() as any);
            await store.fetch();

            await store.deleteNote("a");

            expect(store.notice?.kind).toBe("deleted");
        });

        it("brings the note back and shows no notice when the delete fails", async () => {
            const service = makeService();
            service.deleteNote.mockRejectedValueOnce(new Error("db is locked"));
            const store = new DiaryHistoryStore(service as any);
            await store.fetch();

            await expect(store.deleteNote("a")).rejects.toThrow("db is locked");
            await flushPromises();

            expect(ids(store)).toEqual(["a", "b"]);
            expect(store.notice).toBeNull();
        });
    });

    describe("notice", () => {
        it("gives every notice a new id, so the same kind twice in a row is shown again", () => {
            const now = jest.spyOn(Date, "now");
            const store = new DiaryHistoryStore(makeService() as any);

            now.mockReturnValueOnce(1);
            store.notify("created");
            const first = store.notice;

            now.mockReturnValueOnce(2);
            store.notify("created");

            expect(store.notice).not.toBe(first);
            expect(store.notice?.id).not.toBe(first?.id);
            now.mockRestore();
        });

        it("carries a count for notices about several notes", () => {
            const store = new DiaryHistoryStore(makeService() as any);

            store.notify("imported", 12);

            expect(store.notice).toMatchObject({ kind: "imported", count: 12 });
        });

        it("clears the notice", () => {
            const store = new DiaryHistoryStore(makeService() as any);
            store.notify("updated");

            store.clearNotice();

            expect(store.notice).toBeNull();
        });
    });

    it("finds a note by id", async () => {
        const store = new DiaryHistoryStore(makeService() as any);
        await store.fetch();

        expect(store.getById("b")?.id).toBe("b");
        expect(store.getById("missing")).toBeUndefined();
    });
});
