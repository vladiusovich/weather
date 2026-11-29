import SymptomsStore from "../SymptomsStore";

type TestSymptom = { id: string; name: string; isHidden: boolean };

const symptom = (id: string, isHidden = false): TestSymptom => ({ id, name: id, isHidden });

const makeService = (symptoms = [symptom("a"), symptom("b", true), symptom("c")], usage: Record<string, number> = {}) => {
    const service: { saved: TestSymptom[]; [key: string]: any } = {
        saved: symptoms,
        getList: jest.fn(async () => service.saved),
        getUsage: jest.fn(async () => usage),
        setHidden: jest.fn(async (id: string, isHidden: boolean) => {
            service.saved = service.saved.map((s: TestSymptom) => (s.id === id ? { ...s, isHidden } : s));
        }),
        rename: jest.fn(),
        delete: jest.fn(),
        add: jest.fn(),
    };
    return service;
};

describe("SymptomsStore", () => {
    it("leaves hidden symptoms out of the visible and popular lists", async () => {
        const store = new SymptomsStore(makeService(undefined, { b: 10, c: 2 }) as any);
        await store.fetch();

        expect(store.all.map((s) => s.id)).toEqual(["a", "b", "c"]);
        expect(store.visible.map((s) => s.id)).toEqual(["a", "c"]);
        // "b" is the most used, but hidden
        expect(store.popular.map((s) => s.id)).toEqual(["c", "a"]);
    });

    it("hides a symptom right away and keeps it hidden after saving", async () => {
        const service = makeService();
        const store = new SymptomsStore(service as any);
        await store.fetch();

        const pending = store.setHidden("a", true);
        expect(store.all.find((s) => s.id === "a")?.isHidden).toBe(true);

        await pending;
        expect(service.setHidden).toHaveBeenCalledWith("a", true);
        expect(store.all.find((s) => s.id === "a")?.isHidden).toBe(true);
    });

    it("restores the saved state when hiding fails", async () => {
        const service = makeService();
        service.setHidden.mockRejectedValueOnce(new Error("db is locked"));
        const store = new SymptomsStore(service as any);
        await store.fetch();

        await expect(store.setHidden("a", true)).rejects.toThrow("db is locked");
        expect(store.all.find((s) => s.id === "a")?.isHidden).toBe(false);
    });

    it("reloads the list after rename and delete", async () => {
        const service = makeService();
        const store = new SymptomsStore(service as any);

        await store.rename("a", "A");
        await store.delete("c");

        expect(service.rename).toHaveBeenCalledWith("a", "A");
        expect(service.delete).toHaveBeenCalledWith("c");
        expect(service.getList).toHaveBeenCalledTimes(2);
    });

    it("keeps the list when deleting fails", async () => {
        const service = makeService();
        service.delete.mockRejectedValueOnce(new Error("used"));
        const store = new SymptomsStore(service as any);
        await store.fetch();

        await expect(store.delete("a")).rejects.toThrow("used");
        expect(store.all).toHaveLength(3);
    });
});
