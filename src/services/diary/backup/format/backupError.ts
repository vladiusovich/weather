export type BackupErrorCode =
    /** Not JSON at all */
    | "invalidFile"
    /** JSON, but not a diary backup */
    | "notBackup"
    /** Written by a newer app: this one doesn't know the format yet */
    | "newerVersion"
    /** A diary backup, but its data is broken */
    | "corrupted";

export class BackupError extends Error {
    constructor(public readonly code: BackupErrorCode, message: string) {
        super(message);
        this.name = "BackupError";
    }
}
