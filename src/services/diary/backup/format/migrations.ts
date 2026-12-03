/**
 * Turns `data` of one format version into `data` of the next one.
 * Must be pure and work on plain JSON. Never change a step once it has been released:
 * files written by that version are already out there.
 */
export type BackupMigration = (data: any) => unknown;

/**
 * MIGRATIONS[i] turns version i + 1 into version i + 2. Append only.
 *
 * Example of a future step (v1 → v2, renaming `strength` to `pain`):
 *   (data) => ({
 *       ...data,
 *       notes: data.notes.map((n) => ({
 *           ...n,
 *           symptoms: n.symptoms.map(({ strength, ...s }) => ({ ...s, pain: strength })),
 *       })),
 *   }),
 */
export const MIGRATIONS: BackupMigration[] = [];

/** Brings `data` of `fromVersion` up to `toVersion`, one step at a time */
export const migrateBackupData = (
    data: unknown,
    fromVersion: number,
    toVersion: number,
    migrations: BackupMigration[] = MIGRATIONS,
): unknown => {
    let result = data;

    for (let version = fromVersion; version < toVersion; version++) {
        const step = migrations[version - 1];
        if (!step) {
            throw new Error(`No backup migration from v${version} to v${version + 1}`);
        }
        result = step(result);
    }

    return result;
};
