import NewNoteFormStore from "../store/NewNoteFormStore";

const symptoms = [
    { id: "s1", name: "Headache" },
    { id: "s2", name: "Joint pain" },
    { id: "s3", name: "Knee", isHidden: true },
];

const makeAppStore = (history: any[] = []) => {
    const appStore = {
        diary: {
            symptoms: {
                all: symptoms,
                popular: symptoms,
                fetch: jest.fn(),
                add: jest.fn(async ({ name }: { name: string }) => {
                    const created = { id: "new", name };
                    appStore.diary.symptoms.all = [...appStore.diary.symptoms.all, created];
                    return created;
                }),
                setHidden: jest.fn(async (id: string, isHidden: boolean) => {
                    appStore.diary.symptoms.all = appStore.diary.symptoms.all.map((s) => (s.id === id ? { ...s, isHidden } : s));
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
    return appStore;
};

const t = ((key: string) => key) as any;

describe("NewNoteFormStore", () => {
    it("requires a symptom unless the user feels good", () => {
        const newNoteFormStore = new NewNoteFormStore(makeAppStore() as any, t);

        expect(newNoteFormStore.validateAll()).toBe(false);
        expect(newNoteFormStore.errors.symptoms).toBe("screens.newDiaryNote.errors.noSymptoms");

        newNoteFormStore.setFeelingGood(true);
        expect(newNoteFormStore.errors.symptoms).toBeUndefined();
        expect(newNoteFormStore.validateAll()).toBe(true);
    });

    it("picking a symptom turns 'feeling good' off, and turning it on clears symptoms", () => {
        const newNoteFormStore = new NewNoteFormStore(makeAppStore() as any, t);

        newNoteFormStore.setFeelingGood(true);
        newNoteFormStore.addOrDeleteSymptom("s1");
        expect(newNoteFormStore.values.feelingGood).toBe(false);
        expect(newNoteFormStore.selectedSymptoms.map((s) => s.id)).toEqual(["s1"]);

        newNoteFormStore.setFeelingGood(true);
        expect(newNoteFormStore.selectedSymptoms).toEqual([]);
    });

    it("repeats symptoms and strengths of the last note with symptoms", () => {
        const history = [
            { id: "n2", date: "2026-11-29", comment: "", symptoms: [] },
            { id: "n1", date: "2026-11-28", comment: "", symptoms: [{ id: "s2", name: "Joint pain", strengthOfPain: 8 }] },
        ];
        const newNoteFormStore = new NewNoteFormStore(makeAppStore(history) as any, t);

        expect(newNoteFormStore.lastNote?.id).toBe("n1");
        newNoteFormStore.repeatLastNote();
        expect(newNoteFormStore.selectedSymptoms).toEqual([{ id: "s2", name: "Joint pain", strengthOfPain: 8 }]);
    });

    it("is dirty only after a user change, not after prefilling an edited note", () => {
        const history = [
            { id: "n1", date: "2026-11-28", comment: "hi", symptoms: [{ id: "s1", name: "Headache", strengthOfPain: 3 }] },
        ];
        const newNoteFormStore = new NewNoteFormStore(makeAppStore(history) as any, t, "n1");

        expect(newNoteFormStore.isEditing).toBe(true);
        expect(newNoteFormStore.isDirty).toBe(false);

        newNoteFormStore.deleteSymptom("s1");
        expect(newNoteFormStore.isDirty).toBe(true);
    });

    it("adds a custom symptom and selects it", async () => {
        const newNoteFormStore = new NewNoteFormStore(makeAppStore() as any, t);

        await newNoteFormStore.addCustomSymptom("  Migraine ");
        expect(newNoteFormStore.selectedSymptoms.map((s) => s.name)).toEqual(["Migraine"]);
    });

    it("restores a hidden symptom and selects it", async () => {
        const appStore = makeAppStore();
        const newNoteFormStore = new NewNoteFormStore(appStore as any, t);

        await newNoteFormStore.restoreSymptom("s3");

        expect(appStore.diary.symptoms.setHidden).toHaveBeenCalledWith("s3", false);
        expect(newNoteFormStore.selectedSymptoms.map((s) => s.id)).toEqual(["s3"]);
    });

    it("restoring an already selected symptom doesn't unselect it", async () => {
        const newNoteFormStore = new NewNoteFormStore(makeAppStore() as any, t);
        newNoteFormStore.addOrDeleteSymptom("s3");

        await newNoteFormStore.restoreSymptom("s3");

        expect(newNoteFormStore.selectedSymptoms.map((s) => s.id)).toEqual(["s3"]);
    });
});
