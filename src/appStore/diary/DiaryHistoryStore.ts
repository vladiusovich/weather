import DiaryHistoryService from "@services/diary/diaryHistoryService";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import { reuseUnchanged } from "@utils/array.helper";
import { makeObservable, observable, runInAction } from "mobx";

export type DiaryNoticeKind = "created" | "updated" | "deleted" | "deleteFailed" | "imported";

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
    /** True once the notes have been read: lets the UI tell "loading" and "failed" from "empty" */
    public isLoaded: boolean = false;
    /** Why the last fetch failed; `data` then keeps what was read before */
    public error: unknown = null;
    /** Short confirmation shown on the diary screen after a change */
    public notice: DiaryNotice | null = null;

    constructor(protected diaryHistoryService: DiaryHistoryService) {
        makeObservable(this, {
            // plain read-only rows: a deep observable would proxy every note and symptom on each fetch
            data: observable.ref,
            isLoading: observable,
            isLoaded: observable,
            error: observable.ref,
            notice: observable,
        });
    }

    /** Never rejects: a failure is kept in `error` */
    public async fetch() {
        runInAction(() => {
            this.isLoading = true;
            this.error = null;
        });

        try {
            const history = await this.diaryHistoryService.getHistory();

            runInAction(() => {
                // unchanged notes keep their objects, so memoized list rows skip re-rendering
                this.data = reuseUnchanged(this.data, history, "id");
                this.isLoaded = true;
            });
        } catch (e) {
            console.warn("Diary: failed to read the notes", e);
            runInAction(() => {
                this.error = e;
            });
        } finally {
            runInAction(() => {
                this.isLoading = false;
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

    /** Never rejects: a failed delete is reported by the notice */
    public async deleteNote(id: string) {
        // remove right away so the list reacts instantly; the refetch restores it if the delete failed
        runInAction(() => {
            this.data = this.data.filter((i) => i.id !== id);
        });

        try {
            await this.diaryHistoryService.deleteNote(id);
            this.notify("deleted");
        } catch (e) {
            console.warn("Diary: failed to delete a note", e);
            this.notify("deleteFailed");
        }

        this.fetch();
    }
}

export default DiaryHistoryStore;
