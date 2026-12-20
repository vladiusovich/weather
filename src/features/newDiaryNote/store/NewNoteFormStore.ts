import { NoteSymptom } from "@domain/diary/types";
import AppStoreType from "@store/AppStoreType";
import { TFunction } from "i18next";
import { computed, makeObservable } from "mobx";
import { ValidatorBuilder } from "@shared/validation/index";
import constraints from "@shared/validation/constraints";
import { generateUUID } from "@utils/generateUUID";
import LocalizedFormStore from "@shared/form/formStore/LocalizedFormStore";

export const DEFAULT_PAIN = 5;
export const COMMENT_MAX_LENGTH = 450;

type NewNoteFormFields = {
    date: Date;
    symptoms: NoteSymptom[];
    comment?: string;
    /** "I feel good": a note without symptoms */
    feelingGood: boolean;
}

class NewNoteFormStore extends LocalizedFormStore<NewNoteFormFields> {
    /** Id of the note being edited; undefined when creating a new one */
    public readonly noteId?: string;

    constructor(
        appStore: AppStoreType,
        t: TFunction,
        noteId?: string,
    ) {
        super(appStore, t);

        makeObservable(this, {
            isDirty: computed,
            lastNote: computed,
        });

        const note = noteId ? appStore.diary.history.getById(noteId) : undefined;
        this.noteId = note?.id;

        if (note) {
            this.values.date = new Date(note.date);
            this.values.symptoms = note.symptoms.map((s) => ({ ...s }));
            this.values.comment = note.comment ?? "";
            this.values.feelingGood = note.symptoms.length === 0;
        } else {
            this.values.date = new Date();
            this.values.symptoms = [];
            this.values.feelingGood = false;
        }

        this.initValidation({
            date: ValidatorBuilder.create<Date>()
                .add("required", constraints.requiredDate)
                .build({
                    required: this.t("common.fields.errors.required"),
                }),
            // a note needs at least one symptom, unless the user says they feel good
            symptoms: (value) => (this.values.feelingGood || (value?.length ?? 0) > 0)
                ? undefined
                : this.t("screens.newDiaryNote.errors.noSymptoms"),
        });

        this.appStore.diary.symptoms.fetch();
    }

    public get isEditing() {
        return this.noteId !== undefined;
    }

    /** The user changed something (prefilled edit values don't count) */
    public get isDirty() {
        return Object.keys(this.touched).length > 0;
    }

    /** Every symptom, hidden ones included */
    public get allSymptoms() {
        return this.appStore.diary.symptoms.all;
    }

    public get popularSymptoms() {
        return this.appStore.diary.symptoms.popular;
    }

    public get selectedSymptoms() {
        return this.values.symptoms ?? [];
    }

    /** Most recent note with symptoms, offered as "repeat last note" */
    public get lastNote() {
        return this.appStore.diary.history.data.find((n) => n.id !== this.noteId && n.symptoms.length > 0);
    }

    async submit(): Promise<void> {
        const note = {
            id: this.noteId ?? generateUUID(),
            date: new Date(this.values.date).toISOString(),
            comment: this.values?.comment?.trim() ?? "",
            symptoms: this.values.feelingGood ? [] : this.values.symptoms,
        };

        if (this.noteId) {
            await this.appStore.diary.history.updateNote(note);
            return;
        }

        await this.appStore.diary.history.addNote(note);
    }

    public setFeelingGood(state: boolean) {
        this.setValue("feelingGood", state);
        if (state) {
            this.setValue("symptoms", []);
            // clears a "no symptoms" error; turning it off doesn't flag an error before the user picks anything
            this.validateField("symptoms");
        }
    }

    public repeatLastNote() {
        const last = this.lastNote;
        if (!last) return;

        this.setSymptoms(last.symptoms.map((s) => ({ ...s })));
    }

    public updateSymptom(s: NoteSymptom) {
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
            this.setSymptoms([...this.selectedSymptoms, { ...symptom, strengthOfPain: DEFAULT_PAIN }]);
        }
    }

    public deleteSymptom(id: string) {
        const symptoms = this.selectedSymptoms.filter(s => s.id !== id);
        this.setValue("symptoms", [...symptoms]);
    }

    /** Creates a user symptom and selects it right away */
    public async addCustomSymptom(name: string) {
        const trimmed = name.trim();
        if (!trimmed) return;

        const created = await this.appStore.diary.symptoms.add({ name: trimmed });
        if (created) {
            this.addOrDeleteSymptom(created.id);
        }
    }

    /** Brings a hidden symptom back to the list and selects it */
    public async restoreSymptom(id: string) {
        await this.appStore.diary.symptoms.setHidden(id, false);
        if (!this.isSymptomAdded(id)) {
            this.addOrDeleteSymptom(id);
        }
    }

    /** Picking a symptom means the user doesn't "feel good" anymore */
    private setSymptoms(symptoms: NoteSymptom[]) {
        if (this.values.feelingGood) {
            this.setValue("feelingGood", false);
        }
        this.setValue("symptoms", symptoms);
    }

    private isSymptomAdded(id: string) {
        return this.values?.symptoms?.some(s => s.id === id);
    }

    private findSymptom(id: string) {
        return this.appStore.diary.symptoms.all.find(s => s.id === id);
    }
}

export default NewNoteFormStore;
