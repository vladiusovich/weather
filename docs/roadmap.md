# Roadmap & improvement ideas

## Product direction

The app started as "weather + geomagnetic activity + symptom diary" to look for links between conditions and well-being. The core need turned out to be different: **keeping a well-being diary and tracking recovery dynamics over time**. Weather correlation is a nice-to-have, not the point.

**Decision: the diary is the core; weather becomes an optional module ("factors").**

### 1. Rename the app

"WeatherSense" promises weather. Pick a neutral name about well-being and dynamics so that weather can stay a feature without contradicting the name.

Candidates: "Samochuvstvie" (Well-being), "Pulse", "How I Feel", "Recovery Log".

Places to update: `app.json` (`name`, `slug`), `README.md`, i18n strings. Keep the database file name `weatherSense.db` and the migrations folder as they are, or existing data is lost.

### 2. Reorder tabs ✅ done

1. **Diary**: the default tab on launch
2. **Dynamics**: the current health statistic screen
3. **Weather**: can be hidden with a "Show weather factors" toggle in settings

Done: the diary is `app/(tabs)/index.tsx`, weather moved to `weather.tsx`; the toggle lives in `AppSettingsStore` (AsyncStorage).

### 3. Statistics about dynamics, not weather ✅ done

- A chart per symptom, not only the average pain per note
- Weekly and monthly trends ("getting better or worse?")
- Count "feeling good" notes (no symptoms) as pain = 0
- Weather/Kp overlay: an optional toggle, off by default

Done: values are aggregated per local day (`src/domain/diary/dailyPain.ts`, per symptom in `src/features/healthStatistic/utils/statistic.utils.ts`). The trend compares the last 7/30 days with the 7/30 days before them, and a change under 0.5 counts as "no change". The Kp overlay loads daily max Kp from the GFZ archive only after it is turned on, and the toggle is shown only while weather factors are enabled.
Also done: the "Wellbeing and geomagnetic storms" card compares pain on storm days, 1 and 2 days after them, and calm days over the whole diary (see [geomagnetic.md](geomagnetic.md)).
Not done: a pressure overlay. It needs a location and the Open-Meteo archive API, so it fits better with the weather snapshots in section 4.

### 4. Weather as one of several "factors"

- Save a weather snapshot with every diary note in the background: pressure, 24h pressure change, temperature, humidity. It is cheap and invisible. The data is there if the correlation is ever interesting, and it doesn't get in the way if not.
  - New table such as `weatherSnapshots` linked to `diaryHistoryRecords`, or just the note's location plus the Open-Meteo archive API
  - Backfill old notes from the Open-Meteo archive API
  - Kp does **not** need a snapshot: it is global and the GFZ archive has every date, so the statistics fetch it on demand
- Next weather factors for weather-sensitive users, in order of usefulness: ~~pressure change over 3h/24h and sharp jumps in the forecast~~ ✅; ~~day-to-day temperature swings~~ ✅; ~~humidity and mugginess~~ ✅; ~~air quality~~ ✅; ~~pollen~~ ✅; ~~wind~~ ✅; ~~a combined index of the day~~ ✅. Then the same "storm vs calm" comparison for pressure drops.
  - Pressure done: a card on the weather screen and a "Pressure" screen rate today's and tomorrow's largest 24-hour and 3-hour changes as calm / moderate / strong (see [pressure.md](pressure.md)).
  - Temperature swings done: a card on the weather screen and a "Temperature swings" screen compare today's and tomorrow's mean temperature with the day before (see [temperature.md](temperature.md)).
  - Humidity and mugginess done: a card on the weather screen opens a "Humidity and mugginess" screen. Today and tomorrow are rated by the day's highest dew point (not muggy / humid / muggy, from 16 and 21 °C) with the number of humid hours; relative humidity is shown as a range; charts of temperature with dew point and of relative humidity; an estimate of outdoor air heated to 22 °C (see [humidity.md](humidity.md)). Heat stress (heat + humidity) is not rated yet; it could join the combined index.
  - Air quality done: a card on the weather screen opens an "Air quality" screen. Today and tomorrow are rated for sensitive people (asthma, COPD, heart disease) by the worst hour of the European AQI: calm up to "fair", moderate from 40, strong from 60, after the EEA advice. Also the main pollutant, hours with the index from 40, the cleanest 3 daytime hours, each pollutant against the WHO 2021 guidelines, the EEA advice for the current band and three charts (see [airQuality.md](airQuality.md)). Separate request to the Open-Meteo Air Quality API (`AirQualityStore`), never blocks the weather screen.
  - Pollen done: a separate card and "Pollen" screen from the same data. Six types (alder, birch, olive, grasses, mugwort, ragweed), Europe only; each rated by its daily mean with thresholds per plant, peak hour shown; a chart per type in the air (see [pollen.md](pollen.md)). Next for pollen: "my allergens" (pick the plants that matter) as part of personal thresholds.
  - Wind done: a card on the weather screen opens a "Wind" screen with a compass, the hours until the end of tomorrow (speed, gusts, direction) and both days' speed range and strongest gust; the hourly forecast has a wind row. No levels on purpose: the app doesn't know how a person feels the wind (see [wind.md](wind.md)).
  - Combined index done as "Weather load": a card for today and a screen with three days; the worst factor gives the level (see [weatherLoad.md](weatherLoad.md)). Open: which factors to keep. On live data "High" came out almost every day; the proposal is to make air quality and pollen optional. Look again between 2026-12-27 and 2027-01-03, after a week or two of use.
  - Personal thresholds: the default thresholds are general guidelines. Plan: first a sensitivity setting (low / normal / high), then thresholds learned from the user's own diary (pain on days grouped by pressure change, like the storm analysis). Needs past pressure per note day and some "felt fine" notes.
- Generalize to a "diary + factors" model. Other factors are likely more relevant for recovery: **sleep, medications/procedures, physical activity**.

### 5. Recovery-oriented features

- Reminder to fill in the diary (`expo-notifications`)
- Export to PDF / CSV to show a doctor ✅ done
- Custom user-defined symptoms ✅ done
- Event markers ("started physical therapy", "changed medication") shown on charts, to see what followed them
- Diary filter ✅ done

Export: Settings → "Export" (also a button under the statistic). A PDF report (summary, daily pain chart, per-symptom table, every note) is built from HTML with `expo-print`; CSV has one row per symptom of a note, with a BOM and `;` as the delimiter in Russian so Excel opens it. The file can be saved to a folder the user picks (`Directory.pickDirectoryAsync` from `expo-file-system`) or sent through the share sheet (`expo-sharing`). The builders are pure functions in `src/features/export/utils/`.
Custom symptoms: Settings → "My symptoms" to add, rename, hide and delete. A symptom used in notes can only be hidden (`symptoms.isHidden`, migration `0001`), so the history never changes. Typing the name of a hidden symptom in the note form brings it back instead of creating a duplicate.
Diary filter: the funnel button in the diary header opens a sheet with a search, a period and symptoms. The search looks in symptom names (stored and translated), comments and the "No symptoms" label, not in dates. The period is a preset (all time / 7 / 30 / 90 days, today included) or a custom "from … to …" period: each day is picked in its own calendar, and either may stay empty ("since a day" / "until a day"). Symptoms: a note matches if it has any selected one; "No symptoms" picks the "feeling good" notes. The sheet shows the 5 most frequent symptoms (plus any selected ones) and "N more", which opens the full list with a search. The list is built from the notes, so hidden symptoms used in old notes can be picked too. The calendar and the full list are steps of the same sheet, not stacked sheets. Changes apply on "Apply"; while a filter is on, a bar above the list shows "N of M" and a reset button. The filter lives in memory only (`DiaryFilterStore`), every launch shows all notes. Matching is a pure function in `src/features/diary/utils/filterNotes.ts`.

### 6. Condition-specific note fields (big change, Trello #88)

**Priority: postponed (2026-12-04).** Too large for now; the user decided to keep it as a plan for the future. It still changes the core data model (diary form, statistics, export, database), so when it comes back, do it before building more on the current "symptom + intensity + comment" note.

Context: today a diary note is a symptom + intensity (a scale) + a short comment. That is not enough for a real diary: different conditions have their own important parameters (blood sugar for diabetes, the type of migraine, and so on).

Goal: every symptom/condition has its own set of fields. Some fields come from a template, others are added by the user.

Requirements:

- Entry type: a symptom or a condition (a chronic disease).
- Templates: known symptoms/conditions come with a predefined set of fields.
  - Diabetes: blood sugar (number + unit mmol/L / mg/dL), plus related parameters.
  - Migraine: type (with aura / without aura / tension / cluster, etc. — a choice from a list), intensity on its own scale, duration, location.
- Intensity stays, but its scale can be set per condition (0–10, 1–5, custom labels).
- User fields: any symptom/condition can get its own fields. Field types at least: number (with a unit, optional min/max), text, choice from a list, scale, yes/no.
- Fields can be required or optional.
- The note form is built dynamically from the fields of the chosen symptom/condition (template + user fields).
- The free-text comment stays.

Technical draft:

- A `Condition` entity (symptom/disease) → a set of `FieldDefinition` (`key`, `label`, `type`, `unit`, `options`, `scale`, `required`, `source: template | user`).
- A note stores values as a map `fieldKey → value`, tied to the version of the field definitions.
- The template catalog is built into the app (seed); user fields are stored separately from it.
- Migration: existing notes (intensity + comment) become a `Condition` with basic fields. Today's tables: `symptoms` (custom symptoms, `isHidden`), the `strengthOfPain` column (SQL name `"strengtOfPain"`, see "Database schema"), migrations `0000`, `0001`. Fix the column typo in the same migration.

Affected: the note form (`src/features/diary`), statistics (per-symptom charts use intensity only), export (PDF/CSV columns become dynamic), the "My symptoms" settings screen, the storm and pressure comparisons.

Decided (2026-12-04):

- Removing or changing a field **archives** it: it disappears from the form for new notes, old values stay and are shown in the history and export; a field key is never reused. Same idea as hidden symptoms.
- Intensity is **per symptom/condition**: a flag "has intensity" and its own scale (1–10, 1–5). Existing symptoms keep 1–10. Notes without intensity don't take part in pain charts.
- Several notes a day (blood sugar) need nothing new: a note already has a date and time, and a day can have many notes.

Draft plan, in steps:

1. Data model, form and two built-in templates:
   - migration `0002`: a table of field definitions linked to a symptom; field values stored in the note ↔ symptom row (JSON); intensity settings on the symptom; fix the `"strengtOfPain"` column name;
   - backup format v2 (v1 files stay importable, see [backup.md](backup.md));
   - the note form renders the fields of the chosen condition and checks required ones; the history shows filled values ("Sugar 7.8 mmol/L · after a meal");
   - templates: **Diabetes**: blood sugar (number, mmol/L or mg/dL), when measured (fasting / after a meal / before sleep), insulin (units); no intensity. **Migraine**: type (with aura / without aura / tension / cluster), intensity 1–10, duration (hours), location (left / right / both sides / forehead / back of the head).
2. A settings screen to add the user's own fields to a symptom.
3. Statistics and export for the new fields (e.g. a blood sugar chart).

Before step 1 ships: test the migration on a phone with real data, after a backup.

Open questions:

- How numeric fields take part in correlations with weather and geomagnetic activity (a chart for any numeric field?).
- Should the template catalog be extendable from a server, or local only for now.

### 7. Optional: weather alerts

Push notifications like "pressure will drop by 8 hPa tomorrow" or "geomagnetic storm expected, Kp ≥ 5". Needs `expo-notifications` and background fetch. Low priority under the new direction.

In-app part done: the geomagnetic screen shows the NOAA 3-day Kp forecast, current and upcoming storms and a banner for active NOAA watches/warnings/alerts. Next: the CME arrival forecast from NASA DONKI (free API key), which warns 1–2 days earlier than the Kp forecast.

### 8. Offline cache

Weather data lives only in memory. Persisting the last response (AsyncStorage or SQLite) gives instant start and offline mode. See "Weather updates" below, step 3.

### 9. Choosing the place manually

Done: the weather screen shows the detected place via the system reverse geocoder (`Location.reverseGeocodeAsync`), with coordinates as a fallback.

Next: let the user pick a city instead of the GPS position. Use the Open-Meteo Geocoding API (`geocoding-api.open-meteo.com/v1/search`, free, no key, same provider as the forecast) for search with suggestions; the native `Location.geocodeAsync` returns only coordinates, so it can't drive a suggestion list. Avoid a map picker: `react-native-maps` and `expo-maps` need a Google Maps key on Android. Changes the data model: `weatherSettings` needs a location source (device / chosen city) and persistence.

## Technical improvements

### Error handling

Done: a failed refresh keeps the earlier forecast and shows a notice with the time of the data; the full-screen error is only for when there is no forecast yet. The screen error depends on the weather request only; a NOAA Kp failure is silent by design (the Kp tile hides).

### Weather updates

Planned, in this order, each as a separate change:

1. **Refresh when the user comes back.** The weather loads once, when its tab is first opened; then only by hand, so an app kept in memory for days shows an old forecast. Refresh on return to the app (`useAppStateChange` exists, unused) and on opening the weather tab, if the forecast is older than 30 minutes or the last load failed. The earlier forecast stays on screen meanwhile; a second load must not start while one is running.
2. **Find the place again on a refresh.** The location is read once per launch (`useCurrentLocation`), so after a trip even a manual refresh loads the forecast of the old place. If the new position can't be read, keep the earlier one. A failed load for a new place must not show the old place's forecast under the new name.
3. **Persistent cache.** API clients pass `cacheTimeInSeconds`, but `AxiosHttpClient` ignores it (TODO in the file), so every call goes to the network. Decide where to store the responses, how long they live and what to do with the old format after an app update; or drop the option.

### Dependency updates

Checked on 2026-12-04. Done: drizzle-orm 0.45.4 (security fix), Expo SDK 58 patch versions, in-range updates, Tamagui 3 with Config v6 ([tamagui-v3-migration.md](tamagui-v3-migration.md)). Planned, each as a separate task with its own commit:

| Package | Now → latest | When | Notes |
| --- | --- | --- | --- |
| `mobx` / `mobx-react-lite` | 6 → 7 / 4 → 5 | Next library update | Read both migration guides first. Re-check the MobX rules from the README (field initializers, `makeObservable`, `runInAction`) and run all store tests. |
| `typescript` | 6 → 7 | When Expo supports it | Expo SDK 58 expects `~6.0.3`. |
| `eslint` | 9 → 10 | When `eslint-config-expo` supports it | |
| Native and Expo-managed packages (`react`, `react-native-*`, `async-storage` 3, `@babel/core` 8) | | With the next Expo SDK | Versions are chosen by the SDK: `npx expo install --fix`, never `npm update` on them. |
| `drizzle-orm` | 0.45 → 1.0 | After 1.0 is stable | Breaking for us: relational queries v1 removed for SQLite, SQLite migrators renamed (`migrateSync` / `migrateAsync`), errors wrapped in `DrizzleQueryError`, expo-sqlite `get` returns `undefined` when nothing is found. Needs a migration check on a device. |

Dependabot: 3 moderate alerts are left in dev tooling only (esbuild via `drizzle-kit` → `@esbuild-kit`, minimatch via `@expo/fingerprint` and jest, glob via jest); they don't reach the app and go away with upstream updates. Never run `npm audit fix --force`: it suggests downgrading `expo` to 52 and `drizzle-kit` to 0.18.

### CI and import rules

Postponed on 2026-12-20. There is no CI, and ESLint checks the imports of `src/domain` only.

- GitHub Actions on every push to master and every pull request: `npm ci`, lint, `tsc`, jest. Needs Node 24 (the DB tests use `node:sqlite`). `tsc` passes without the files that are not in git.
- Import rules for the other layers with `import/no-restricted-paths`: the plugin already comes with `eslint-config-expo`. Allow the factors' `*Card` components on the weather screen.
- Imports that break the rules now: `backup` → `export`, `weather` → `geoMagnetic` and `solarTransition`, `HourlyChart` → `healthStatistic` (`Legend`, `useChartTheme`), `LocalizedFormStore` → `AppStoreType`.

### Foreign keys

Postponed on 2026-12-20. SQLite doesn't check foreign keys in the app: `PRAGMA foreign_keys` is never turned on, and the Android build of expo-sqlite doesn't turn it on by default (checked in the built library, not on a running device). In the tests they are on, so the tests are stricter than the app.

Why it matters: if a note links to a symptom that doesn't exist, `DiaryHistoryService.getHistory` throws and the whole diary fails to load. It is unlikely: `SymptomsService.delete` checks the usage and deletes in two steps, and a note saved between them would cause it.

Plan, on every start:

1. Turn the keys off explicitly (a retried start can reuse a connection where they are on, and a migration that recreates a table would fail), then run the migrations.
2. Repair what `PRAGMA foreign_key_check` finds, in one transaction. A missing symptom: create a hidden "Unknown symptom" with the same id, so the note and its pain are kept. A link without its note: delete it.
3. Turn the keys on, outside a transaction: inside one the PRAGMA does nothing.

### Database schema

`src/infrastructure/db/schema.ts`:
- Typo in the column name: the TS field is already `strengthOfPain`, but the SQL column is still `"strengtOfPain"`. Renaming it now needs a migration (there are two already: `0000`, `0001`).
- Foreign keys have no `onDelete: "cascade"`; `diaryHistoryRepository` deletes the links by hand
- No index on `diaryHistoryRecords.date`

### Cleanup

- ~~`src/features/uikit/typography copy/` looks like an accidental duplicate~~ ✅ removed
- ~~`src/utils/fileSystemHelper.ts` and the packages only it used (`dom-to-image`, `expo-media-library`, `react-native-view-shot`) were unused~~ ✅ removed; the native modules are gone, so the next dev build must be rebuilt
- `d3` is imported as a whole (`import * as d3` in `src/shared/components/charts/d3/lineChart/`); `d3-scale` and `d3-shape` are probably enough
- The `android` script in `package.json` hardcodes the `Pixel_6_API_30` device

## Suggested order

1. ~~Make the diary the default tab~~ ✅; rename the app — still open
2. ~~Rework statistics around symptom dynamics, including the "feeling good" fix~~ ✅
3. ~~Weather visibility toggle~~ ✅; background weather snapshots — still open
4. Recovery features: ~~export~~ ✅, ~~custom symptoms~~ ✅; reminders and event markers — still open
5. Condition-specific note fields (section 6, Trello #88): postponed, the plan is kept in section 6
6. Weather updates: refresh on return, then the place, then the cache
7. Technical cleanup and tests along the way (schema typo first); foreign keys, CI and import rules are postponed

Also done outside the plan: a theme setting (system / light / dark); the geomagnetic activity screen (Kp now and forecast, storms, Ap, NOAA bulletins); the pressure, temperature swing and humidity cards and screens.
