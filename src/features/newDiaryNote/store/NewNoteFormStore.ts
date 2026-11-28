import { Symptom } from "@appTypes/diary/DiaryHistoryItem";
import AppStoreType from "@store/AppStoreType";
import { TFunction } from "i18next";
import { ValidatorBuilder } from "@shared/validation/index";
import constraints from "@shared/validation/constraints";
import { generateUUID } from "@utils/generateUUID";
import LocalizedFormStore from "@shared/form/formStore/LocalizedFormStore";

type NewNoteFormFields = {
    date: Date;
    symptoms: Symptom[];
    comment?: string;
}

class NewNoteFormStore extends LocalizedFormStore<NewNoteFormFields> {
    /** Id of the note being edited; undefined when creating a new one */
    public readonly noteId?: string;

    constructor(
        store: AppStoreType,
        t: TFunction,
        noteId?: string,
    ) {
        super(store, t);

        const note = noteId ? store.diary.history.getById(noteId) : undefined;
        this.noteId = note?.id;

        if (note) {
            this.values.date = new Date(note.date);
            this.values.symptoms = note.symptoms.map((s) => ({ ...s }));
            this.values.comment = note.comment ?? "";
        } else {
            this.values.date = new Date();
        }

        this.initValidation({
            date: ValidatorBuilder.create<Date>()
                .add("required", constraints.requiredDate)
                .build({
                    required: this.t("common.fields.errors.required"),
                }),
            symptoms: ValidatorBuilder.create<Symptom[]>()
                .add("required", constraints.requiredSymptoms)
                .build({
                    required: this.t("common.fields.errors.required"),
                }),
        });

        this.store.diary.symptoms.fetch();
    }

    public get allSymptoms() {
        return this.store.diary.symptoms.all;
    }

    public get popularSymptoms() {
        return this.store.diary.symptoms.popular;
    }

    public get selectedSymptoms() {
        return this.values.symptoms ?? [];
    }

    public get isEditing() {
        return this.noteId !== undefined;
    }

    async submit(): Promise<void> {
        const note = {
            id: this.noteId ?? generateUUID(),
            date: this.values.date.toString(), // TODO
            comment: this.values?.comment ?? "",
            symptoms: this.values.symptoms,
        };

        if (this.noteId) {
            await this.store.diary.history.updateNote(note);
            return;
        }

        await this.store.diary.history.addNote(note);
    }

    public updateSymptom(s: Symptom) {
        const newState = (this.values?.symptoms ?? []).map(i =>
            i.id === s.id ? s : i
        );

        this.setValue("symptoms", newState);
    }
    public addOrDeleteSymptom(id: string) {
        if (this.isSymptomAdded(id)) {
            this.deleteSymptom(id);
            return;
        }

        const symptom = this.findSymptom(id);

        if (symptom) {
            const v = this.values.symptoms ?? [];
            this.setValue("symptoms", [...v, { ...symptom, strengthOfPain: 5 }]);
        }
    }
    public deleteSymptom(id: string) {
        const symptoms = this.values.symptoms.filter(s => s.id !== id);
        this.setValue("symptoms", [...symptoms]);
    }

    private isSymptomAdded(id: string) {
        return this.values?.symptoms?.some(s => s.id === id);
    }

    private findSymptom(id: string) {
        return this.store.diary.symptoms.all.find(s => s.id === id);
    }
}

export default NewNoteFormStore;
