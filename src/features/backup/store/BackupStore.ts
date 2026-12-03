import { computed, makeObservable, observable, runInAction } from "mobx";
import AppStoreType from "@store/AppStoreType";
import DiaryBackupService from "@services/diary/backup/diaryBackupService";
import { BackupError, BackupErrorCode } from "@services/diary/backup/format/backupError";
import { CurrentBackup } from "@services/diary/backup/format/types";
import { ImportSummary } from "@services/diary/backup/importPlan";
import { waitForPaint } from "@utils/promise.helper";
import {
    buildBackupFileName, createBackupFile, downloadBackupOnWeb, isWebBackup, pickBackupFile, saveBackupFile, shareBackupFile,
} from "../service/backupFile";

export type ExportAction = "save" | "share";

export type ExportResult = { kind: "saved"; fileName: string } | { kind: "error" } | null;

export type ImportState =
    | { kind: "idle" }
    /** The picker is open or the file is being read */
    | { kind: "reading" }
    | { kind: "preview"; backup: CurrentBackup; summary: ImportSummary }
    | { kind: "importing"; backup: CurrentBackup; summary: ImportSummary }
    | { kind: "done"; summary: ImportSummary }
    | { kind: "error"; code: BackupErrorCode | "unknown" };

/** State of the backup screen: creating a backup file and restoring the diary from one */
class BackupStore {
    /** The export action in progress */
    public exporting: ExportAction | null = null;
    public exportResult: ExportResult = null;
    public importState: ImportState = { kind: "idle" };
    /** False once the user has left the screen: the import result then goes to the diary notice */
    private isScreenOpen = true;

    constructor(
        private appStore: AppStoreType,
        private backupService: DiaryBackupService,
    ) {
        makeObservable(this, {
            exporting: observable,
            exportResult: observable,
            importState: observable.ref,
            notesCount: computed,
            isDiaryEmpty: computed,
        });
    }

    private get history() {
        return this.appStore.diary.history;
    }

    public get notesCount() {
        return this.history.data.length;
    }

    /** Only once loaded: an unknown count must not block the buttons as "empty" */
    public get isDiaryEmpty() {
        return this.history.isLoaded && this.notesCount === 0;
    }

    public setScreenOpen(isOpen: boolean) {
        this.isScreenOpen = isOpen;
    }

    public loadDiary() {
        if (!this.history.isLoaded) {
            this.history.fetch();
        }
    }

    /** `shareTitle` is the share sheet's title; it is ignored for saving */
    public async export(action: ExportAction, shareTitle: string) {
        runInAction(() => {
            this.exporting = action;
            this.exportResult = null;
        });

        try {
            const now = new Date();
            const content = this.backupService.serialize(await this.backupService.createBackup(now));
            const fileName = buildBackupFileName(now);

            if (isWebBackup()) {
                downloadBackupOnWeb(content, fileName);
                return;
            }

            const file = await createBackupFile(content, fileName);

            if (action === "share") {
                await shareBackupFile(file, shareTitle);
                return;
            }

            if (await saveBackupFile(file)) {
                runInAction(() => {
                    this.exportResult = { kind: "saved", fileName };
                });
            }
        } catch (e) {
            console.warn(`Backup: failed to ${action}`, e);
            runInAction(() => {
                this.exportResult = { kind: "error" };
            });
        } finally {
            runInAction(() => {
                this.exporting = null;
            });
        }
    }

    /** Lets the user pick a file and shows what importing it would do */
    public async chooseFile() {
        this.setImportState({ kind: "reading" });

        try {
            const text = await pickBackupFile();
            if (text === null) {
                this.setImportState({ kind: "idle" });
                return;
            }

            const backup = this.backupService.parse(text);
            const summary = await this.backupService.previewImport(backup);
            this.setImportState({ kind: "preview", backup, summary });
        } catch (e) {
            console.warn("Backup: failed to read the file", e);
            this.setImportState({ kind: "error", code: e instanceof BackupError ? e.code : "unknown" });
        }
    }

    public async confirmImport() {
        const state = this.importState;
        if (state.kind !== "preview") return;

        this.setImportState({ ...state, kind: "importing" });

        let summary: ImportSummary;
        try {
            // the import blocks the JS thread (a sync transaction): show the spinner first
            await waitForPaint();
            summary = await this.backupService.importBackup(state.backup);
            this.setImportState({ kind: "done", summary });
        } catch (e) {
            console.warn("Backup: failed to import", e);
            this.setImportState({ kind: "error", code: "unknown" });
            return;
        }

        if (!this.isScreenOpen && summary.addedNotes > 0) {
            this.history.notify("imported", summary.addedNotes);
        }

        // the diary screens show the imported notes and symptoms; the import itself already succeeded
        try {
            await Promise.all([this.history.fetch(), this.appStore.diary.symptoms.fetch()]);
        } catch (e) {
            console.warn("Backup: failed to reload the diary after import", e);
        }
    }

    public cancelImport() {
        this.setImportState({ kind: "idle" });
    }

    private setImportState(state: ImportState) {
        runInAction(() => {
            this.importState = state;
        });
    }
}

export default BackupStore;
