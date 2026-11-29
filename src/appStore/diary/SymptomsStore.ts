import { SymptomEntity } from "@db/schema";
import SymptomsService from "@services/diary/symptomsService";
import { computed, makeObservable, observable, runInAction } from "mobx";

const POPULAR_COUNT = 6;

class SymptomsStore {
    public all: SymptomEntity[] = [];
    /** symptomId -> number of diary notes that mention it */
    public usage: Record<string, number> = {};

    constructor(private sympomsService: SymptomsService) {
        makeObservable(this, {
            all: observable,
            usage: observable,
            visible: computed,
            popular: computed,
        });
    }

    /** Symptoms offered in the note form: the hidden ones are left out */
    public get visible() {
        return this.all.filter((s) => !s.isHidden);
    }

    /** Most used in the diary first; unused ones keep the list order and fill the rest */
    public get popular() {
        return this.visible
            .map((s, index) => ({ s, index, uses: this.usage[s.id] ?? 0 }))
            .sort((a, b) => b.uses - a.uses || a.index - b.index)
            .slice(0, POPULAR_COUNT)
            .map((i) => i.s);
    }

    public async fetch() {
        const [symptoms, usage] = await Promise.all([
            this.sympomsService.getList(),
            this.sympomsService.getUsage(),
        ]);

        runInAction(() => {
            this.all = symptoms;
            this.usage = usage;
        });
    }

    /** Creates a symptom and reloads the list; returns the created one */
    public async add(symptom: { name: string }) {
        const created = await this.sympomsService.add(symptom);
        await this.fetch();
        return created;
    }

    public async rename(id: string, name: string) {
        await this.sympomsService.rename(id, name);
        await this.fetch();
    }

    public async setHidden(id: string, isHidden: boolean) {
        // flip right away so the switch reacts instantly; the refetch restores it if saving failed
        runInAction(() => {
            this.all = this.all.map((s) => (s.id === id ? { ...s, isHidden } : s));
        });

        try {
            await this.sympomsService.setHidden(id, isHidden);
        } finally {
            await this.fetch();
        }
    }

    public async delete(id: string) {
        await this.sympomsService.delete(id);
        await this.fetch();
    }
}

export default SymptomsStore;
