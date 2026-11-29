import NewNoteFormStore from "../store/NewNoteFormStore";

const symptoms = [
    { id: "s1", name: "Headache" },
    { id: "s2", name: "Joint pain" },
    { id: "s3", name: "Knee", isHidden: true },
];

const makeStore = (history: any[] = []) => {
    const store = {
        diary: {
            symptoms: {
                all: symptoms,
                popular: symptoms,
                fetch: jest.fn(),
                add: jest.fn(async ({ name }: { name: string }) => {
                    const created = { id: "new", name };
                    store.diary.symptoms.all = [...store.diary.symptoms.all, created];
                    return created;
                }),
                setHidden: jest.fn(async (id: string, isHidden: boolean) => {
                    store.diary.symptoms.all = store.diary.symptoms.all.map((s) => (s.id === id ? { ...s, isHidden } : s));
                }),
            },
            history: {
                data: history,
                getById: (id: string) => history.find((n) => n.id === id),
                addNote: jest.fn(),
                updateNote: jest.fn(),
            },
        },
    };
    return store;
};

const t = ((key: string) => key) as any;

describe("NewNoteFormStore", () => {
    it("requires a symptom unless the user feels good", () => {
        const form = new NewNoteFormStore(makeStore() as any, t);

        expect(form.validateAll()).toBe(false);
        expect(form.errors.symptoms).toBe("screens.newDiaryNote.errors.noSymptoms");

        form.setFeelingGood(true);
        expect(form.errors.symptoms).toBeUndefined();
        expect(form.validateAll()).toBe(true);
    });

    it("picking a symptom turns 'feeling good' off, and turning it on clears symptoms", () => {
        const form = new NewNoteFormStore(makeStore() as any, t);

        form.setFeelingGood(true);
        form.addOrDeleteSymptom("s1");
        expect(form.values.feelingGood).toBe(false);
        expect(form.selectedSymptoms.map((s) => s.id)).toEqual(["s1"]);

        form.setFeelingGood(true);
        expect(form.selectedSymptoms).toEqual([]);
    });

    it("repeats symptoms and strengths of the last note with symptoms", () => {
        const history = [
            { id: "n2", date: "2026-11-29", comment: "", symptoms: [] },
            { id: "n1", date: "2026-11-28", comment: "", symptoms: [{ id: "s2", name: "Joint pain", strengthOfPain: 8 }] },
        ];
        const form = new NewNoteFormStore(makeStore(history) as any, t);

        expect(form.lastNote?.id).toBe("n1");
        form.repeatLastNote();
        expect(form.selectedSymptoms).toEqual([{ id: "s2", name: "Joint pain", strengthOfPain: 8 }]);
    });

    it("is dirty only after a user change, not after prefilling an edited note", () => {
        const history = [
            { id: "n1", date: "2026-11-28", comment: "hi", symptoms: [{ id: "s1", name: "Headache", strengthOfPain: 3 }] },
        ];
        const form = new NewNoteFormStore(makeStore(history) as any, t, "n1");

        expect(form.isEditing).toBe(true);
        expect(form.isDirty).toBe(false);

        form.deleteSymptom("s1");
        expect(form.isDirty).toBe(true);
    });

    it("adds a custom symptom and selects it", async () => {
        const form = new NewNoteFormStore(makeStore() as any, t);

        await form.addCustomSymptom("  Migraine ");
        expect(form.selectedSymptoms.map((s) => s.name)).toEqual(["Migraine"]);
    });

    it("restores a hidden symptom and selects it", async () => {
        const store = makeStore();
        const form = new NewNoteFormStore(store as any, t);

        await form.restoreSymptom("s3");

        expect(store.diary.symptoms.setHidden).toHaveBeenCalledWith("s3", false);
        expect(form.selectedSymptoms.map((s) => s.id)).toEqual(["s3"]);
    });

    it("restoring an already selected symptom doesn't unselect it", async () => {
        const form = new NewNoteFormStore(makeStore() as any, t);
        form.addOrDeleteSymptom("s3");

        await form.restoreSymptom("s3");

        expect(form.selectedSymptoms.map((s) => s.id)).toEqual(["s3"]);
    });
});
