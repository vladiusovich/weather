import { DiaryFilter, EMPTY_DIARY_FILTER } from "@appTypes/diary/DiaryFilter";
import { computed, makeObservable, observable, runInAction } from "mobx";

/**
 * Filter of the diary list. Lives in memory only: every launch shows all notes,
 * so nothing stays hidden by a filter the user forgot about.
 */
class DiaryFilterStore {
    /** Applied filter; replaced as a whole, so the list can memoize on it */
    public value: DiaryFilter = EMPTY_DIARY_FILTER;
    public isSheetOpen: boolean = false;

    constructor() {
        makeObservable(this, {
            value: observable.ref,
            isSheetOpen: observable,
            activeCount: computed,
            isActive: computed,
        });
    }

    /** Number of criteria in use: symptoms, period, search */
    public get activeCount() {
        const { symptomIds, period, query } = this.value;
        return Number(symptomIds.length > 0) + Number(period !== "all") + Number(query.trim() !== "");
    }

    public get isActive() {
        return this.activeCount > 0;
    }

    public apply(filter: DiaryFilter) {
        runInAction(() => {
            const query = filter.query.trim();
            // a custom period without days limits nothing
            const hasDays = Boolean(filter.range?.from || filter.range?.to);
            const period = filter.period === "custom" && !hasDays ? "all" : filter.period;
            this.value = { ...filter, query, period, range: period === "custom" ? filter.range : null };
        });
    }

    public reset() {
        runInAction(() => {
            this.value = EMPTY_DIARY_FILTER;
        });
    }

    public openSheet() {
        runInAction(() => {
            this.isSheetOpen = true;
        });
    }

    public closeSheet() {
        runInAction(() => {
            this.isSheetOpen = false;
        });
    }
}

export default DiaryFilterStore;
