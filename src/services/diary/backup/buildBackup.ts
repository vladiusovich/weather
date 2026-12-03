import { SymptomEntity } from "@db/schema";
import { BACKUP_FORMAT, CURRENT_FORMAT_VERSION, CurrentBackup } from "./format/types";

export interface BackupSourceNote {
    id: string;
    date: string;
    comment: string | null;
    diaryHistoryRecordsToSymptoms: { symptomId: string; strengthOfPain: number }[];
}

/** DB rows → the current backup format. Notes go oldest first, so files diff and read nicely */
export const buildBackup = (
    symptoms: SymptomEntity[],
    notes: BackupSourceNote[],
    exportedAt: Date,
    appVersion?: string,
): CurrentBackup => ({
    format: BACKUP_FORMAT,
    formatVersion: CURRENT_FORMAT_VERSION,
    exportedAt: exportedAt.toISOString(),
    appVersion,
    data: {
        symptoms: symptoms.map(({ id, name, isHidden }) => ({ id, name, isHidden })),
        notes: [...notes]
            .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
            .map((note) => ({
                id: note.id,
                date: note.date,
                comment: note.comment ?? null,
                symptoms: note.diaryHistoryRecordsToSymptoms.map((link) => ({
                    symptomId: link.symptomId,
                    strength: link.strengthOfPain,
                })),
            })),
    },
});
