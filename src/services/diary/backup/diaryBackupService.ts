import { UnitOfWork } from "@db/repositories/unitOfWork";
import { buildBackup } from "./buildBackup";
import { buildImportPlan, ImportSummary } from "./importPlan";
import { parseBackup } from "./format/parseBackup";
import { CurrentBackup } from "./format/types";

/** Backup and restore of the whole diary: notes and the symptom list */
class DiaryBackupService {
    constructor(
        private unitOfWork: UnitOfWork,
        private appVersion?: string,
    ) { }

    public async createBackup(now = new Date()): Promise<CurrentBackup> {
        const [symptoms, notes] = await Promise.all([
            this.unitOfWork.symptomRepository.getAll(),
            this.unitOfWork.diaryHistoryRepository.getAll(),
        ]);

        return buildBackup(symptoms, notes, now, this.appVersion);
    }

    public serialize(backup: CurrentBackup) {
        return JSON.stringify(backup, null, 2);
    }

    /** Reads a file of any known format version; throws BackupError */
    public parse(text: string): CurrentBackup {
        return parseBackup(text);
    }

    /** What an import would do, without changing anything */
    public async previewImport(backup: CurrentBackup): Promise<ImportSummary> {
        const snapshot = await this.unitOfWork.diaryBackupRepository.getSnapshot();
        return buildImportPlan(backup.data, snapshot).result;
    }

    /** Adds the backup's new notes and symptoms in one transaction; existing notes are skipped */
    public async importBackup(backup: CurrentBackup): Promise<ImportSummary> {
        return this.unitOfWork.diaryBackupRepository.importInTransaction(
            (snapshot) => buildImportPlan(backup.data, snapshot),
        );
    }
}

export default DiaryBackupService;
