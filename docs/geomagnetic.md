# Geomagnetic activity: sources, time, levels and the storm analysis

## Why this exists

The app shows geomagnetic activity in four places: the Kp tile on the weather screen, the
"Geomagnetic activity" screen behind it, the weather load (see [weatherLoad.md](weatherLoad.md)), and the
"Wellbeing and geomagnetic storms" card in the statistics. They use two data sources, several scales (Kp, ap/Ap, G1–G5) and two time systems
(UTC data, local-time display). None of this is obvious from any single file, and most mistakes
here look like correct numbers. This doc collects the rules.

## Two sources, and why both

| | NOAA SWPC | GFZ Potsdam |
|---|---|---|
| What | Real-time **estimated** Kp, ~7 days back plus the **3-day forecast**; storm bulletins | **Definitive** Kp, archive since 1932 |
| Used for | Kp tile, Kp screen (now, forecast, storms, banner) | Statistics: Kp chart overlay and the storm analysis |
| Code | `api/rest/noaaSpaceWeather`, `services/spaceWeather`, `appStore/weather/SpaceWeatherStore.ts` | `api/rest/gfzGeoMagnetic`, `services/geoMagnetic`, `features/healthStatistic/store` |
| Notes | [README](../src/infrastructure/api/rest/noaaSpaceWeather/README.md) | [README](../src/infrastructure/api/rest/gfzGeoMagnetic/README.md) |

- NOAA has the forecast, but only a week of history. GFZ has the full history, but no forecast.
- The same 3-hour slot can differ by ⅓–1 Kp between them: NOAA estimates in real time, GFZ
  publishes the final value later. Don't mix both in one chart without saying so.
- Both are public, with no API key.

### No database storage

Geomagnetic activity is the same for the whole planet and GFZ keeps it forever, so it is **not**
saved with diary notes: the statistics fetch Kp by date on demand. Local weather (pressure,
temperature) is different: it depends on where the user was, so correlating it with the diary
will need a location or a weather snapshot per note (see [roadmap](roadmap.md), section 4).

## Data flow

```
NoaaSpaceWeatherApi ─► spaceWeather.parsers (pure) ─► SpaceWeatherService ─► SpaceWeatherStore ─► Kp tile, Kp screen
GeoMagneticApi ─► GeoMagneticService ─► HealthStatisticStore.fetchKp ─► statistics chart and storm analysis
```

- **Parsing is pure functions** in `src/services/spaceWeather/utils/spaceWeather.parsers.ts`,
  tested on stored NOAA answers. The service only calls the API and passes the answer on.
- SWPC has no versioning and has changed formats before. The parser drops broken rows instead of
  failing and still accepts the old "array of string arrays with a header row" shape.
- `SpaceWeatherStore.fetch()` never throws. It loads with the weather (`useWeatherData`), but a
  NOAA failure never turns the weather screen into an error: the Kp tile just hides. The Kp
  screen loads again by itself if it opens without data.

## Time

- **Stored in UTC.** NOAA sends UTC without a zone suffix (`2026-12-03T21:00:00`,
  `2026-12-03 12:09:35.423`); the parser turns it into ISO with `Z`. GFZ requests and answers are UTC.
- **Shown in local time**: everything the user sees, via `dayjs(iso)`.
- **Days are local days.** Kp rows on the Kp screen, daily max Kp and daily Ap in the statistics
  are grouped by the local calendar day, so they line up with diary days.
- **Slots are UTC-aligned.** Kp slots start at 00, 03 … 21 **UTC**. In local time they start at
  `offset mod 3h`: 00, 03 … in UTC+3; 02, 05 … 23 in UTC+2; 02:30, 05:30 … in UTC+5:30. The Kp
  screen places bars and hour labels with `getSlotShift` / `toSlotIndex` / `getSlotLabels`
  (`features/geoMagnetic/utils/geoMagnetic.helpers.ts`). Don't assume local 00/03/06.
- **Daily Ap differs from the official one.** The official Ap averages a UTC day; ours averages
  the local day. It is intentional (matches diary days); expect small differences from NOAA/GFZ.
- Tests that depend on time build real UTC-aligned slots, so they pass in any machine time zone.
  To check, run e.g. `TZ=Asia/Kolkata npx jest src/features/geoMagnetic`.

## Scales

Levels are in `src/domain/factors/kpLevel.ts`, `formatKp` in `src/utils/kp.helper.ts`, Ap in
`src/features/geoMagnetic/utils/ap.utils.ts`.

**Kp** is 0–9 in thirds and comes as decimals: 2.33 = "2+", 2.67 = "3−", 3 = "3". Always
display it with `formatKp`, never the raw number.

**Level** (`getKpLevel`) rounds to the nearest whole Kp first:

| Kp | Level | NOAA G scale |
|---|---|---|
| 0–2 | quiet | — |
| 3 | unsettled | — |
| 4 | active | — |
| 5 | minor storm | G1 |
| 6 | moderate storm | G2 |
| 7 | strong storm | G3 |
| 8 | severe storm | G4 |
| 9 | extreme storm | G5 |

NOAA counts **"5−" (4.67) as G1** already, so `kpToStormLevel` (in the parsers) rounds too:
4.33 is not a storm, 4.67 is. When NOAA sends its own `noaa_scale`, it wins over the computed level.

**ap / Ap**: `kpToAp` converts Kp (in thirds) to ap in nT with the standard table; the daily Ap is
the mean of the day's eight ap values. Classes (`getApLevel`): below 8 quiet, 8–15 unsettled,
16–29 active, 30–49 minor storm, 50–99 major, 100+ severe. Ap is linear, Kp is not: Kp 5 is ap 48,
Kp 9 is ap 400. On the Kp screen "≈Ap" means the day is incomplete or partly a forecast.

## Storms and bulletins on the Kp screen

- **Storm episode** (`findStorms`): consecutive 3-hour slots with a G1+ level. A gap in the data
  ends it. `getStormSummary` picks the storm going on now, the next upcoming one, and the last
  finished one (shown only when nothing is going on). History is NOAA's ~7 days.
- **Bulletins**: only geomagnetic codes are kept: `WATA` (watch), `WARK` (warning), `ALTK`
  (alert), `SUMK` (summary), `WARSUD` / `SUMSUD` (sudden impulse). Radiation and radio bulletins
  are dropped.
- **Banner** (`getActiveStormAlert`): the newest watch, warning or alert of the last 72 hours with
  a G1+ level that no later `CANCEL` of the same code withdrew. The headline is translated; the
  original NOAA line is shown under it.

## Storm analysis in the statistics

`calcStormImpact` in `features/healthStatistic/utils/statistic.utils.ts`, shown by `StormImpactCard`.

- **Storm day**: a day whose max Kp (GFZ) is 4.6 or more, i.e. "5−" and up, matching G1.
- **Groups**: average pain on storm days, 1 day after and 2 days after (a day can be in several
  groups when storms are close together), and **calm days**: days with notes and no storm on that
  day or the 2 days before. Only days with notes and a known Kp count.
- **Range**: the whole diary, not the selected period: a month rarely has enough storms. Kp is
  loaded from 2 days before the first note so that early notes can still follow a storm.
- **Threshold**: no comparison until there are at least 3 storm days and 3 calm days with notes
  (`MIN_IMPACT_DAYS`).
- Shown only when "Show weather factors" is on, like the Kp chart overlay.
- **Wording**: the card says these are coincidences in time, not a cause. Research on
  geomagnetic storms and wellbeing is weak and mixed; keep any new text equally careful and
  avoid medical promises.

## Colors

Kp levels and the statistic chart series are theme tokens in `themes.ts`: `$kpQuiet` … `$kpG5`,
`$chartPain`, `$chartKp`, with separate light and dark shades. The Kp colors are also used for
text, so each shade is chosen for contrast on its theme's cards (at least 3:1). In components pass
the token (`KP_LEVEL_COLORS[level]`); in d3/SVG charts take raw values from `useChartColors()`,
because SVG doesn't understand tokens. Don't add hex colors for these in components.

## Known limitations

- **HTTP caching is not implemented.** `cacheTimeInSeconds` is passed by the API clients, but
  `AxiosHttpClient` ignores it (see its TODO), so every call hits the network.
- NOAA's estimated Kp and GFZ's definitive Kp can disagree; the Kp screen uses NOAA, the
  statistics use GFZ.
- The storm analysis compares averages; it has no significance test and doesn't control for other
  factors (weather, weekday, treatment).
- Planned: the CME arrival forecast from NASA DONKI, for 1–2 days more warning than the 3-day Kp
  forecast (needs a free API key). See [roadmap](roadmap.md).
