# Diary backup: file format, versions and migrations

## Why this exists

Settings → Backup saves the whole diary (notes and the symptom list) to a JSON file and restores
it from one. Users keep these files for years and may open an old file in a much newer app, or
send a file from a newer app to a phone with an older one. So the file format is a **contract**:

- it is **decoupled from the DB schema**. The DB can change freely (drizzle migrations, see
  [README → Database](../README.md#database)). The backup format changes only through a new
  format version and a migration step;
- every released version must stay importable forever.

## Where the code lives

```
src/services/diary/backup/
  format/
    types.ts               format description: envelope, v1 types, CURRENT_FORMAT_VERSION
    migrations.ts          MIGRATIONS: step-by-step upgrades between format versions
    validateBackupData.ts  checks data of the CURRENT version, returns a clean copy
    parseBackup.ts         text → current format (parse → envelope → migrate → validate)
    backupError.ts         BackupError + error codes shown in the UI
  buildBackup.ts           DB rows → current format (export)
  importPlan.ts            what an import adds to the diary (pure, no DB access)
  diaryBackupService.ts    the public API used by the screen
  __tests__/
    fixtures/backup.v1.json   a real file of every released version
src/infrastructure/db/repositories/diaryBackupRepository.ts   snapshot + transactional insert
src/features/backup/       the screen: BackupStore, export / import sections, file helpers
```

## The file

```json
{
  "format": "weathersense-diary",
  "formatVersion": 1,
  "exportedAt": "2026-12-03T09:15:00.000Z",
  "appVersion": "1.0.0",
  "data": {
    "symptoms": [
      { "id": "…", "name": "Headache", "isHidden": false }
    ],
    "notes": [
      {
        "id": "…",
        "date": "2026-11-28T08:30:00.000Z",
        "comment": "Rainy and windy",
        "symptoms": [{ "symptomId": "…", "strength": 6 }]
      }
    ]
  }
}
```

### Envelope (never changes)

| Field           | Meaning                                                              |
|-----------------|----------------------------------------------------------------------|
| `format`        | always `"weathersense-diary"`: tells a diary backup from other JSON  |
| `formatVersion` | integer ≥ 1, the version of `data`                                   |
| `exportedAt`    | ISO date-time of the export                                          |
| `appVersion`    | optional, diagnostics only: import never depends on it               |
| `data`          | the payload; its shape depends on `formatVersion`                    |

Only `data` evolves. Nothing outside it may be renamed, removed or change meaning, or older apps
won't even recognize the file to report "newer version".

### `data` v1

- `symptoms[]`: `id` (non-empty string), `name` (non-empty, trimmed on import),
  `isHidden` (boolean, optional, default `false`). Ids are unique within the file.
- `notes[]`: `id` (non-empty string), `date` (string accepted by `Date.parse`, ISO in practice),
  `comment` (string or `null`, optional, default `null`), `symptoms[]`.
- `notes[].symptoms[]`: `symptomId` (must exist in `data.symptoms`), `strength` (pain, number 0–10).

Export writes notes oldest first, pretty-printed with 2 spaces, so files read and diff nicely.
The file name is `weathersense-diary-YYYY-MM-DD.json`.

## How import works

```
file text
  │  JSON.parse                         fails → invalidFile
  ▼
envelope check: format, formatVersion   fails → notBackup
  │  formatVersion > current            → newerVersion
  ▼
migrateBackupData(v → v+1 → … → current)  a step throws → corrupted
  ▼
validateBackupData (current version only)  fails → corrupted
  ▼
CurrentBackup ──► previewImport (summary shown to the user, nothing written)
              └─► importBackup  (one DB transaction)
```

`BackupError.code` goes to `BackupStore` and is shown via `screens.backup.import.errors.<code>` in
`assets/locales/*.json`. Any other exception is shown as `unknown`.

### Merge rules (`importPlan.ts`)

Import only **adds**, it never changes or deletes what the diary already has:

- a note whose `id` is already in the diary is **skipped** (so importing the same file twice is safe);
- a symptom is matched **by id, then by name** (trimmed, case-insensitive). Ids differ between
  devices because the default symptoms get random ids on every install. No match → the symptom is
  added with the file's id;
- if two file symptoms map to one local symptom, a note keeps it once (the first one wins);
- `ImportSummary` reports `totalNotes`, `addedNotes`, `skippedNotes`, `addedSymptoms`.

### The transaction

`DiaryBackupRepository.importInTransaction` reads the snapshot, runs the plan and inserts the
rows in one transaction: a failed import leaves the diary as it was. Rows are inserted in chunks
of 200 to stay under SQLite's limit of bound variables.

The callback is **synchronous on purpose**: drizzle's expo-sqlite transaction commits as soon as
the callback returns, so anything awaited inside an async callback would run outside the
transaction. Don't make it `async`. Because it blocks the JS thread, `BackupStore` waits for a
painted frame (`waitForPaint`) before starting it, so the spinner is visible.

## Changing the format

### Do I need a new version?

| Change                                                         | New version? |
|----------------------------------------------------------------|--------------|
| add an **optional** field with a sensible default              | no           |
| add a required field                                           | yes          |
| rename or remove a field                                       | yes          |
| change a field's meaning, units or range (e.g. pain 0–10 → 0–5) | yes          |
| change the DB schema without changing what is exported         | no           |
| change the envelope                                            | never        |

An optional field without a new version: old files just lack it (give it a default in
`validateBackupData`), old apps ignore it (validation drops unknown fields). Add it to the
types, to `buildBackup` and to the import side, and cover both "present" and "missing" in tests.

### Adding version N (step by step)

Example: v1 → v2 renames `strength` to `pain`.

1. **Before changing anything**, make sure `__tests__/fixtures/backup.v<N-1>.json` exists and is
   a real file written by the current app (v1 already has one).
2. **`format/types.ts`**: add the v2 types next to v1 (keep v1 as it is), add `BackupV2`, point
   `CurrentBackupData` / `CurrentBackup` to v2, set `CURRENT_FORMAT_VERSION = 2`.
3. **`format/migrations.ts`**: append the step. `MIGRATIONS[i]` turns version `i + 1` into `i + 2`,
   so v1 → v2 is `MIGRATIONS[0]`:

    ```ts
    export const MIGRATIONS: BackupMigration[] = [
        // v1 → v2: strength → pain
        (data) => ({
            ...data,
            notes: data.notes.map((n: any) => ({
                ...n,
                symptoms: n.symptoms.map(({ strength, ...s }: any) => ({ ...s, pain: strength })),
            })),
        }),
    ];
    ```

4. **`format/validateBackupData.ts`**: describe **only the new current version** (v2). Older
   versions never reach it: they are migrated first.
5. **`buildBackup.ts`**: write v2.
6. **`importPlan.ts`** (and the repository, if needed): read v2.
7. **Fixture**: export a real backup from the updated app and save it as
   `__tests__/fixtures/backup.v2.json`, then register it in `FIXTURES` in `parseBackup.test.ts`.
   The `it.each(VERSIONS)` test then checks that every version reads into the current format.
8. Optionally add a "reads the vN fixture completely" test for the new fields, like the v1 one.
9. `npm test`.

### Rules for migration steps

- **Never edit, reorder or delete a released step or fixture.** Files written by that version are
  already out there. Fix a bad step by appending a new one.
- A step is a **pure function of plain JSON**: no DB, no app state, no current date, no imports of
  current types (`data` is `any` on purpose, the shape is that of an old version).
- A step does one hop (v → v+1). Long chains are fine: `migrateBackupData` runs them in a row.
- Don't validate inside a step: if the input is broken and the step throws, the error is reported
  as `corrupted`. Full validation happens once, after the last step.
- Keep `MIGRATIONS.length === CURRENT_FORMAT_VERSION - 1` (a test checks it).

### Older apps and newer files

An app that reads up to vN rejects a vN+1 file with `newerVersion` ("update the app"). That is
why optional additions don't bump the version: they keep files readable by older apps.
