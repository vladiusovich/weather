---
name: project-architecture
description: "Architecture of this app (WeatherSense): layers and which may import which, where dependencies are created and injected, startup order, who owns state, how features are split and what they may share. Use before adding or moving code across files here: a new screen or feature, store, service, API client, repository, table, setting or shared component; when deciding where a piece of logic belongs; when planning or reviewing a refactoring; when debugging startup or dependency wiring; and when the user asks how the project is organised. Use it even if the user only says \"add X\" and does not mention architecture."
---

# Project architecture

How the code is divided and wired, and where new code goes. Commands, the stack and the path alias table are
in `README.md`; domain rules (thresholds, time zones, file formats) are in `docs/`. If this skill and the code
disagree, trust the code and tell the user that the skill is out of date.

For step-by-step file lists (new screen, API, service, store, table, form, setting), read
[references/recipes.md](references/recipes.md).

## The layers

```
app/                     routes: screen title + one feature component
  └─ src/features/       UI of one topic, its hooks, pure utils, sometimes its own store
       └─ src/appStore/  global MobX stores: state shared by screens
            └─ src/services/        business rules, raw data → app models
                 └─ src/infrastructure/
                      api/rest/     HTTP calls only
                      db/           schema, repositories, migrations, seeds

src/appInit/             composition root: creates everything above, in order
src/domain/              app types and pure rules, used by all the layers
src/shared/ hooks/ theme/ utils/ types/    support code used by the layers
```

Calls go down, data comes back up. Each layer has one reason to change:

| Layer | Does | Doesn't |
| --- | --- | --- |
| `app/` | Sets `Stack.Screen` options, reads route params, renders a feature | Hold logic or state, call stores for data (the tab layout reads settings to hide a tab) |
| `features/` | Renders, handles user actions, derives view data from stores | Query the DB, call an API client |
| `appStore/` | Holds observable state, loading and error flags, calls services | Know about React, navigation or translations; parse raw data |
| `services/` | Maps responses and rows to app models, enforces business rules | Hold UI state, know about stores |
| `infrastructure/api` | One class per external API, returns the response body as is | Map or interpret the response |
| `infrastructure/db` | Queries and transactions, one repository per topic | Decide business rules: it receives them (see `importInTransaction(plan)`) |
| `domain/` | Defines app types (`diary/types.ts`) and pure rules | Know about React, MobX, the DB, translations, colors or any other layer |

### Which imports are allowed

| From | May import |
| --- | --- |
| `app` | `features`, `shared`, `hooks`, `theme`, `appInit` (root layout only) |
| `features` | `domain`, `shared`, `hooks`, `utils`, `theme`, `types`; only *types and constants* from `services` and `appStore` |
| `appStore` | `services`, `domain`, `utils`, `types` |
| `services` | `infrastructure`, `domain`, `utils`, `types` |
| `infrastructure` | `domain`, `utils`, `types` |
| `shared`, `hooks`, `theme` | each other, `domain`, `utils`, `types`; `hooks` also reach the app context |
| `utils`, `types` | each other, `domain` |
| `domain` | itself and `dayjs`, nothing else (ESLint `no-restricted-imports` checks it) |

Nothing imports upwards: not `services` → `appStore`, not `appStore` → `features`, not `shared` → `features`.
That is what lets a service be tested without stores, and a store without React. Import across folders through
the aliases (`@features/*`, `@store/*`, `@services/*`, `@api/*`, `@db/*`, …), and relatively inside a feature.

Two things are used directly and are not injected: i18n (`@services/translations/i18n`, an i18next singleton)
and AsyncStorage (`AppSettingsStore`, `SeedService`, i18n).

## Dependencies

There is no DI container. Dependencies are passed through constructors, and everything that lives as long as
the app is created in `src/appInit`:

| File | Creates | From |
| --- | --- | --- |
| `initDb()` in `infrastructure/db/index.ts` | the Drizzle client and `UnitOfWork` with all repositories | — |
| `apiLayer.init.ts` | API clients (`AppApiLayer`) | — |
| `appServices.init.ts` | services (`AppServicesRootType`) | `unitOfWork`, `api` |
| `appStore.init.ts` | root stores (`AppStoreType`) | `services` |

- A service takes only what it needs: `UnitOfWork` (DB) or one API client, not the whole context.
- A root store (`WeatherStore`, `DiaryStore`) takes all the services and hands each child store just its own.
  Child stores never see `AppServicesRootType`.
- `UnitOfWork` only groups repositories. It has no transaction method: a write that must be atomic is one
  repository method using `db.transaction`. Drizzle's expo-sqlite transaction commits when the callback
  returns, so inside it use only sync calls (`.run()`, `.all()`, `.get()`); anything awaited runs outside.
- An API client takes an `IHttpClient` through its constructor. `apiLayer.init.ts` creates a separate
  `AxiosHttpClient` for each API, with its base URL. `cacheTimeInSeconds` is passed but does nothing yet: there
  is no cache.

### Getting dependencies in the UI

`useAppContext()` returns `{ appStore, services, unitOfWork, api }`. Components use `appStore`:

```ts
const { appStore } = useAppContext();
const { spaceWeatherStore } = appStore.weather;
```

- Take `services` from the context only to construct a feature store, not to call a service from a component:
  loading, errors and races would then have to be handled again in every component.
- `unitOfWork` and `api` are in the context for historical reasons. Don't use them in new UI code.
- Outside React (stores, services, utils) there is no context: pass the dependency in.

## Startup

`app/_layout.tsx` keeps the splash screen → `AppContextProvider` → `AppContextCreator.create()` runs, in order:

1. **i18n**, first, so that the error screen is translated whatever fails next
2. **open the DB**
3. **migrations**
4. **seeds**, once, guarded by an AsyncStorage flag
5. **API clients → services → stores**; `initAppStore` awaits `AppSettingsStore.load()`, so the first render
   already has the right theme and tabs
6. **dev tools** (`devSeed`), dev builds only

Nothing below the provider renders until this finishes, so features can rely on the context being complete.
A step that throws leads to `StartupError`; its retry runs all the steps again with a new `AppContextCreator`.
Consequences for new startup code:

- Every step must be safe to run twice. Don't keep a DB handle or a "done" flag at module level, unless the
  flag is set only after success (as in `initResources`).
- Every step delays the first screen. Load screen data from the screen, not at startup; network requests
  don't belong here at all.
- `StartupError` renders outside the app context, with its own `TamaguiProvider`. It can't use
  `useAppContext()`, nor any component that does.

## State: who owns it

| State | Where | Created by |
| --- | --- | --- |
| Used by several screens, or must survive leaving the screen | `src/appStore/<area>/` | `appInit` |
| Complex state of one screen (async steps, derived data) | `src/features/<feature>/store/` | `useState(() => new XStore(deps))` in the feature's root component |
| A form | `<feature>/store/`, extends `LocalizedFormStore` | `useCreateForm(XFormStore, ...args)` |
| Simple state of one component | `useState` | the component |

A feature store may take `AppStoreType` to read or refresh global state (`BackupStore` reloads the diary after
an import). A global store must not know about a feature store.

Rules that stores follow:

- **Initialize every field.** Babel strips bare declarations, so MobX would not see them and the UI would not
  react.
- Change state after `await` inside `runInAction`. Wrap components that read stores, and those that call a
  hook reading stores, in `observer`.
- Use `observable.ref` for data that is replaced as a whole (lists, API data): deep proxies are slow.
- **Reads don't reject.** `fetch()` catches, keeps the old data and puts the failure in `error`, so that the UI
  can tell "loading", "failed" and "empty" apart. Older exceptions: `WeatherDataStore.fetch` and
  `SymptomsStore.fetch` do reject, so their callers must handle it.
- **Writes called by a form do reject.** `FormStore.handleSubmit` catches and shows `submitError`; a write that
  swallows its error looks saved.
- If a fetch can be started twice, guard it with a `requestId` so that an older response can't overwrite a
  newer one (`AirQualityStore`).
- Name variables and fields after the class: `spaceWeatherStore`, never `store` or `form`. Older fields
  (`weather.weatherData`, `diary.history`) keep their names.

## Domain

Code belongs in `src/domain` when both are true:

1. It makes sense without a screen: what a note is, when two symptom names are the same.
2. More than one feature or layer needs it.

| File | Holds |
| --- | --- |
| `time/localDay.ts` | Local day keys (`YYYY-MM-DD`), the bounds of a day and the start of a "last N days" period |
| `time/dailySeries.ts` | `DailyValue`: one value per local day, and building a sorted series |
| `diary/types.ts` | `Symptom` (in the user's list), `NoteSymptom` (in a note), `DiaryHistoryItem` |
| `diary/symptomName.ts` | Which names count as equal, and the check of a new name |
| `diary/dailyPain.ts` | Pain of a note and average pain per day |
| `diary/painLevel.ts` | Pain levels: none / low / medium / high |
| `factors/level.ts` | Calm / moderate / strong, and rating a value or a change by thresholds |
| `factors/hourlySeries.ts` | `HourlyPoint`, the current hour, mean / min / max of a day |
| `factors/kpLevel.ts`, `factors/kpForecast.ts` | Kp levels; a point of the Kp forecast |
| `factors/airPollutant.ts`, `factors/pollenType.ts` | The pollutants and pollen types the app knows |
| `factors/pressure.ts`, `temperature.ts`, `humidity.ts`, `airQuality.ts`, `pollen.ts` | Default thresholds of the factor and the rating of one local day |
| `factors/geoMagnetic.ts` | The day's level by its strongest geomagnetic storm |
| `factors/dayIndex.ts` | One level a day from all rated factors; `INDEX_FACTORS` lists them |

- Name a file after one responsibility, not after an entity: `symptomName.ts`, not `symptoms.ts`.
- Code for one screen stays in its feature, even if it is pure: the order of the "My symptoms" list is in
  `settings/utils`, the search of the note form in `newDiaryNote/utils`.
- Formatting, units, colors and labels are not domain. If a rule needs a translated name, take it as a function
  argument (`getLabel`).
- Domain types don't extend DB entities. Services turn rows into them field by field, so a schema change
  stops at the service.

## Features

One folder in `src/features` is one topic the user would name: a screen, or a screen with its card elsewhere.

```
<feature>/
  Feature.tsx       root component, rendered by the route
  components/       or folders named after parts of the screen (diary, newDiaryNote, backup)
  hooks/            reads stores and derives view data (usePressure)
  utils/            pure functions: calculations, formatting, grouping
  store/            the feature's own store, if it needs one
  service/          device I/O: files, sharing, printing (backup, export)
  types/  __tests__/
```

Create only the folders that are needed. Helpers go to `utils/`, not to the feature root.

**Calculations are pure functions** taking data, `now` and thresholds as arguments. Hooks and stores call them.
This keeps the rules testable without mocks, and thresholds replaceable by personal ones later.

### Weather factors

Pressure, temperature, humidity, air quality and pollen are **separate features**. Don't merge them into an
umbrella folder or let one import from another. They follow one pattern:

```
store data → use<Factor>() hook → utils/<factor>.utils.ts → { current, outlook: today / tomorrow }
                                        ↓
              <Factor>Card (on the weather screen) and <Factor> (its own screen)
```

The rating of one day and its thresholds are in `domain/factors/<factor>.ts`, so that other code can rate a day
without importing the feature. `<factor>.utils.ts` adds today / tomorrow and what only the factor's screen shows.

The weather screen owns loading: `useWeatherData` fetches the forecast, space weather and air quality together,
and only a failed forecast is an error of the whole screen. Factor features read the stores, show an empty
state without data and, if their data has its own store, offer a retry. Features may share one source: pollen
and air quality both read `airQualityStore`.

`weatherLoad` puts all rated factors together. It calls `domain/factors` directly and doesn't import the factor
features.

### Sharing between features

A feature doesn't import another feature. Move what two of them need to:

| What | Where |
| --- | --- |
| UI kit, with no domain knowledge | `src/shared/components/ui`, exported through `UI` |
| Domain UI | `src/shared/components/` (`format`, `charts`, `weatherFactor`) |
| App types and rules | `src/domain/<topic>`, tests in its `__tests__/` |
| Technical helpers with no app meaning (arrays, formatting) | `src/utils/<topic>.helper.ts`, tests in `src/utils/__tests__` |
| React hooks | `src/hooks` |
| Shared state | `src/appStore` |
| API requests and responses, other types used by several layers | `src/types` |
| App models a service returns | `src/services/<topic>/types` |

The one accepted exception is composition: the weather screen imports the factors' `*Card` components. To open
another feature, navigate to its route instead of importing it.

Inside `src/shared/components/ui` and `src/shared/form`, import concrete files, not the `UI` index: the UI kit
and the forms use each other, and the index would close an import cycle.

## Where does this code go?

Take the first row that fits:

1. An HTTP request or SQL → `infrastructure`
2. Turning raw data into an app model, or a rule that needs stored data ("a used symptom can't be
   deleted") → `services`
3. State that several screens need → `appStore`
4. A pure calculation or rule for one feature → its `utils/`; for two or more → `src/domain`
5. Device APIs (location, files, sharing, printing) → the feature's `hooks/` or `service/`
6. Anything else about showing things → the feature's components

If a method only passes a call through (`DiaryHistoryService.deleteNote`), keep it anyway: it keeps stores
independent of repositories.

## Known deviations

These exist in the code. Don't copy them, and don't fix them along the way unless asked: each is a separate
change.

- `HealthStatistic` creates `DiaryStatisticService` from `unitOfWork` in the component, and the service lives
  in `features/healthStatistic/service`. New services go to `src/services` and `appServices.init.ts`.
- Feature → feature imports: `backup` → `export`
  (`isPickerCancelled`), `weather` → `geoMagnetic` and `solarTransition` (helpers).
- `shared` → `features`: `HourlyChart` takes `Legend` and `useChartTheme` from `healthStatistic`.
- `shared` → `appStore`: `LocalizedFormStore` depends on `AppStoreType`.
- `src/utils/wind.helper.ts` holds rules shared by the wind feature and the hourly strip (calm, compass
  points), which belong in `src/domain`.
- `runSeeds` logs a failed seeder and doesn't rethrow, so `SeedService` still sets the "seeded" flag: a failed seed
  neither shows `StartupError` nor runs again.
- Response mapping is a private method in `OpenMeteoService` and `AirQualityService`. The preferred form is a
  pure function in the service's `utils/`, as in `spaceWeather/utils/spaceWeather.parsers.ts`.

## Tests

Tests are in `__tests__/` next to the code. Each layer is tested with a fake of the layer below, passed to the
constructor:

| Code | Test with |
| --- | --- |
| `domain`, `utils`, parsers | plain calls, fixed `now` |
| Service | a fake `UnitOfWork` or API client |
| Store | a fake service |
| Repository | `createTestDb()` from `infrastructure/db/testing`: real SQL and migrations in memory |
| Device I/O | `jest.mock` of the Expo module |

If a test needs `jest.mock` for the project's own code, a dependency is probably not injected.

## Before finishing

- The new code's imports fit the table above, and no new deviation has appeared.
- A new class that lives as long as the app is in its root type and its `appInit` file.
- Text is in both `en.json` and `ru.json`; code and comments are in English.
- `npx tsc --noEmit`, `npm run lint` and `npm test` pass.
- If the change alters what this skill describes (a layer, a startup step, a shared folder, a deviation fixed),
  propose an update of this file too.
