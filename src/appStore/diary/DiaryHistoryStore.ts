import DiaryHistoryService from "@services/diary/diaryHistoryService";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import { makeObservable, observable, runInAction } from "mobx";

export type DiaryNoticeKind = "created" | "updated" | "deleted" | "imported";

export interface DiaryNotice {
    /** Changes on every notify, so the same kind twice in a row still shows */
    id: number;
    kind: DiaryNoticeKind;
    /** For notices about several notes, e.g. how many were imported */
    count?: number;
}

class DiaryHistoryStore {
    public data: DiaryHistoryItem[] = [];
    public isLoading: boolean = false;
    /** True once the first fetch has finished: lets the UI tell "loading" from "empty" */
    public isLoaded: boolean = false;
    /** Short confirmation shown on the diary screen after a change */
    public notice: DiaryNotice | null = null;

    constructor(protected diaryHistoryService: DiaryHistoryService) {
        makeObservable(this, {
            data: observable,
            isLoading: observable,
            isLoaded: observable,
            notice: observable,
        });
    }

    public async fetch() {
        runInAction(() => {
            this.isLoading = true;
        });

        try {
            const history = await this.diaryHistoryService.getHistory();

            runInAction(() => {
                this.data = history;
            });
        } finally {
            runInAction(() => {
                this.isLoading = false;
                this.isLoaded = true;
            });
        }
    }

    public notify(kind: DiaryNoticeKind, count?: number) {
        runInAction(() => {
            this.notice = { id: Date.now(), kind, count };
        });
    }

    public clearNotice() {
        runInAction(() => {
            this.notice = null;
        });
    }

    public getById(id: string) {
        return this.data.find((i) => i.id === id);
    }

    public async addNote(item: DiaryHistoryItem) {
        await this.diaryHistoryService.addNote(item);
        this.fetch();
    }

    public async updateNote(item: DiaryHistoryItem) {
        await this.diaryHistoryService.updateNote(item);
        this.fetch();
    }

    public async deleteNote(id: string) {
        // remove right away so the list reacts instantly; the refetch restores it if the delete failed
        runInAction(() => {
            this.data = this.data.filter((i) => i.id !== id);
        });

        try {
            await this.diaryHistoryService.deleteNote(id);
            this.notify("deleted");
        } finally {
            this.fetch();
        }
    }
}

export default DiaryHistoryStore;
