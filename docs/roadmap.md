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

Done: values are aggregated per local day (`src/features/healthStatistic/utils/statistic.utils.ts`). The trend compares the last 7/30 days with the 7/30 days before them, and a change under 0.5 counts as "no change". The Kp overlay loads daily max Kp from the GFZ archive only after it is turned on, and the toggle is shown only while weather factors are enabled.
Not done: a pressure overlay. It needs a location and the Open-Meteo archive API, so it fits better with the weather snapshots in section 4.

### 4. Weather as one of several "factors"

- Save a weather snapshot with every diary note in the background: pressure, 24h pressure change, Kp, temperature, humidity. It is cheap and invisible. The data is there if the correlation is ever interesting, and it doesn't get in the way if not.
  - New table such as `weatherSnapshots` linked to `diaryHistoryRecords`
  - Backfill old notes from the Open-Meteo archive API and GFZ history
- Generalize to a "diary + factors" model. Other factors are likely more relevant for recovery: **sleep, medications/procedures, physical activity**.

### 5. Recovery-oriented features

- Reminder to fill in the diary (`expo-notifications`)
- Export to PDF / CSV to show a doctor ✅ done
- Custom user-defined symptoms ✅ done
- Event markers ("started physical therapy", "changed medication") shown on charts, to see what followed them

Export: Settings → "Export" (also a button under the statistic). A PDF report (summary, daily pain chart, per-symptom table, every note) is built from HTML with `expo-print`; CSV has one row per symptom of a note, with a BOM and `;` as the delimiter in Russian so Excel opens it. The file can be saved to a folder the user picks (`Directory.pickDirectoryAsync` from `expo-file-system`) or sent through the share sheet (`expo-sharing`). The builders are pure functions in `src/features/export/utils/`.
Custom symptoms: Settings → "My symptoms" to add, rename, hide and delete. A symptom used in notes can only be hidden (`symptoms.isHidden`, migration `0001`), so the history never changes. Typing the name of a hidden symptom in the note form brings it back instead of creating a duplicate.

### 6. Optional: weather alerts

Push notifications like "pressure will drop by 8 hPa tomorrow" or "geomagnetic storm expected, Kp ≥ 5". Needs `expo-notifications` and background fetch. NOAA SWPC provides a 3-day Kp forecast. Low priority under the new direction.

### 7. Offline cache

Weather data lives only in memory. Persisting the last response (AsyncStorage or SQLite) gives instant start and offline mode.

## Technical improvements

### Error handling

In `src/features/weather/hooks/useWeatherData.ts`:
- An error is shown only when **both** requests fail. A partial failure (only weather or only Kp) is silent.
- The `"Cant get data"` message is hardcoded and not translated with i18n.

### Timezone

`WeatherDataStore.fetch()` sends `timezone: "GMT"`, so daily aggregates (min/max, precipitation probability) are computed over GMT days, not local ones. Use `timezone: "auto"`.

### Database schema

`src/infrastructure/db/schema.ts`:
- Typo in the column name: the TS field is already `strengthOfPain`, but the SQL column is still `"strengtOfPain"`. Renaming it now needs a migration (there are two already: `0000`, `0001`).
- Foreign keys have no `onDelete: "cascade"`; `diaryHistoryRepository` deletes the links by hand
- No index on `diaryHistoryRecords.date`

### Cleanup

- ~~`src/features/uikit/typography copy/` looks like an accidental duplicate~~ ✅ removed
- `src/utils/fileSystemHelper.ts` is imported nowhere; it is the only user of `dom-to-image` (plus `declare module` in `src/types/types.d.ts`)
- Dependencies that are not imported anywhere in `src`/`app`: `dom-to-image` (see above), `react-native-redash`, `react-native-localize` (`expo-localization` is already there), and `mobx-react` alongside `mobx-react-lite`
- `d3` is imported as a whole (`import * as d3` in `src/shared/components/charts/d3/lineChart/`); `d3-scale` and `d3-shape` are probably enough
- The `android` script in `package.json` hardcodes the `Pixel_6_API_30` device

### Tests

There are 12 test files now (stores, statistic utils, export, form, helpers). Still not covered:
- `DiaryStatisticService`
- `WeatherDataStore` computed fields (`daily`, `hourly`)

## Suggested order

1. ~~Make the diary the default tab~~ ✅; rename the app — still open
2. ~~Rework statistics around symptom dynamics, including the "feeling good" fix~~ ✅
3. ~~Weather visibility toggle~~ ✅; background weather snapshots — still open
4. Recovery features: ~~export~~ ✅, ~~custom symptoms~~ ✅; reminders and event markers — still open
5. Technical cleanup and tests along the way (schema typo first)

Also done outside the plan: a theme setting (system / light / dark).
