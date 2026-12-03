/**
 * The diary backup file format.
 *
 * It is a contract with files users keep for years, so it is decoupled from the DB schema:
 * the DB can change freely, the format changes only through a new version and a migration.
 *
 * Rules:
 * - an optional field with a sensible default can be added without a new version
 *   (old files just lack it, old apps ignore it);
 * - anything else (rename, removal, meaning change) needs a new version, a step in `MIGRATIONS`
 *   and a fixture file in `__tests__/fixtures`;
 * - the envelope (`format`, `formatVersion`, `exportedAt`, `appVersion`, `data`) never changes.
 */

export const BACKUP_FORMAT = "weathersense-diary";

/** The version this app writes. Must equal MIGRATIONS.length + 1 */
export const CURRENT_FORMAT_VERSION = 1;

export interface BackupEnvelope<V extends number, D> {
    format: typeof BACKUP_FORMAT;
    formatVersion: V;
    /** ISO date-time */
    exportedAt: string;
    /** For diagnostics only; import never depends on it */
    appVersion?: string;
    data: D;
}

// ---- v1 ----

export interface BackupSymptomV1 {
    id: string;
    name: string;
    isHidden: boolean;
}

export interface BackupNoteSymptomV1 {
    symptomId: string;
    /** Pain 0–10 */
    strength: number;
}

export interface BackupNoteV1 {
    id: string;
    /** ISO date-time */
    date: string;
    comment: string | null;
    symptoms: BackupNoteSymptomV1[];
}

export interface BackupDataV1 {
    symptoms: BackupSymptomV1[];
    notes: BackupNoteV1[];
}

export type BackupV1 = BackupEnvelope<1, BackupDataV1>;

// ---- current ----

export type CurrentBackupData = BackupDataV1;
export type CurrentBackup = BackupV1;
