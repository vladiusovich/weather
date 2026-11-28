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
            popular: computed,
        });
    }

    /** Most used in the diary first; unused ones keep the list order and fill the rest */
    public get popular() {
        return this.all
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
}

export default SymptomsStore;
