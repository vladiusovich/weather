import { BackupError } from "./backupError";
import { BackupMigration, migrateBackupData, MIGRATIONS } from "./migrations";
import { validateBackupData } from "./validateBackupData";
import { BACKUP_FORMAT, CURRENT_FORMAT_VERSION, CurrentBackup } from "./types";

interface ParseOptions {
    /** Overridable for tests */
    currentVersion?: number;
    migrations?: BackupMigration[];
}

/**
 * Reads a backup file of any known version and returns it in the current format:
 * parse → check the envelope → migrate step by step → validate.
 * Throws BackupError with a code the UI can show.
 */
export const parseBackup = (text: string, options: ParseOptions = {}): CurrentBackup => {
    const { currentVersion = CURRENT_FORMAT_VERSION, migrations = MIGRATIONS } = options;

    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch {
        throw new BackupError("invalidFile", "The file is not valid JSON");
    }

    if (typeof raw !== "object" || raw === null || (raw as { format?: unknown }).format !== BACKUP_FORMAT) {
        throw new BackupError("notBackup", "The file is not a diary backup");
    }

    const envelope = raw as Record<string, unknown>;
    const version = envelope.formatVersion;

    if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
        throw new BackupError("notBackup", "The backup has no valid format version");
    }
    if (version > currentVersion) {
        throw new BackupError(
            "newerVersion",
            `The backup has format v${version}, this app reads up to v${currentVersion}`,
        );
    }

    let data: unknown;
    try {
        data = migrateBackupData(envelope.data, version, currentVersion, migrations);
    } catch (e) {
        // a migration of broken data fails somewhere inside: report it as broken data
        throw new BackupError("corrupted", `Couldn't upgrade the backup from v${version}: ${(e as Error).message}`);
    }

    return {
        format: BACKUP_FORMAT,
        formatVersion: currentVersion as CurrentBackup["formatVersion"],
        exportedAt: typeof envelope.exportedAt === "string" ? envelope.exportedAt : "",
        appVersion: typeof envelope.appVersion === "string" ? envelope.appVersion : undefined,
        data: validateBackupData(data),
    };
};
