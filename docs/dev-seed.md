# Test data seeding (dev console)

## Why this exists

The diary and statistics screens need a lot of notes to be tested properly (long ranges,
many symptoms, chart pan/zoom). Entering them by hand is slow, so dev builds expose a
`devSeed` helper on the global object that generates diary notes straight into the local
SQLite DB.

It is **dev only**: `installDevTools` returns early unless `__DEV__` is true, so nothing is
exposed in release builds. Test notes are **not** part of the startup seeds
(`seedRunner.ts`) and never get into a regular DB on their own.

## How to use

1. Start the app: `npx expo start`.
2. Open the JS console: press `j` in the Expo CLI (React Native DevTools).
3. On startup the console shows `devSeed is available in the console`. Call:

```js
devSeed.help()                                            // list of options
devSeed.diary()                                           // 90 days, 0–2 notes per day
devSeed.diary({ days: 365, maxPerDay: 3, clear: true })   // a year of data, old notes wiped
devSeed.diary({ days: 30, minPain: 7, goodChance: 0, seed: 42 })
devSeed.clearDiary()                                      // delete ALL diary notes
```

After `diary()` and `clearDiary()` the diary list refreshes on its own.

## Options for `devSeed.diary(options?)`

All options are optional.

| Option          | Default | Meaning                                            |
|-----------------|---------|----------------------------------------------------|
| `days`          | `90`    | how many days back from today                      |
| `minPerDay`     | `0`     | min notes per day (0 leaves some days empty)       |
| `maxPerDay`     | `2`     | max notes per day                                  |
| `goodChance`    | `0.25`  | share (0–1) of "feeling good" notes, no symptoms   |
| `maxSymptoms`   | `3`     | max symptoms in one note                           |
| `minPain`       | `1`     | pain range, clamped to 1–10                        |
| `maxPain`       | `10`    |                                                    |
| `commentChance` | `0.4`   | share (0–1) of notes with a comment                |
| `clear`         | `false` | wipe existing notes before seeding                 |
| `seed`          | —       | number; the same seed gives the same data          |

Generated notes:

- dates are ISO 8601, times between 07:00 and 23:00 local; today's notes never land in the future;
- symptoms are picked from the ones already in the DB (the symptoms seed runs on startup);
- everything is written in one transaction (with `clear`, the wipe is in the same transaction).

## Known limitations

- The health statistics screen loads its data when it mounts. If it is already open while
  seeding, re-enter the screen or tap refresh to see the new data.
- `clearDiary()` deletes **all** diary notes, including ones entered by hand.

## Where the code lives

| File | Role |
|------|------|
| `src/appInit/devTools.ts` | defines the global `devSeed`, refreshes the diary store, help text |
| `src/appInit/appContextCreator.ts` | calls `installDevTools` as the last init step |
| `src/infrastructure/db/seed/seeders/diaryNotes.seeder.ts` | `DiaryNotesSeed`: note generation and defaults |
| `src/infrastructure/db/repositories/diaryHistoryRepository.ts` | `createRange` (bulk insert in chunks) and `deleteAll` |

To add an option: extend `DiaryNotesSeedOptions` and `DEFAULTS` in the seeder, then update the
`HELP` text in `devTools.ts` and the table above.
