# Atmospheric pressure: data, change levels and the pressure screen

## Why this exists

Weather-sensitive people tend to react not to the pressure level itself but to how fast it
changes, whether it falls or rises. The app rates pressure changes for today and tomorrow and
shows them in two places: the "Pressure" card on the weather screen and the "Pressure" screen
behind it (`app/pressure`). This doc covers where the data comes from, how a change is rated and
what is deliberately left for later.

## Data

- Source: Open-Meteo forecast, hourly `pressure_msl` (sea-level pressure, hPa) for the weather
  screen's location. No separate request: it comes with the weather.
- The request has `past_hours=48` and `forecast_hours=72` (`openMeteo.constants.ts`), so the
  hourly series runs from 48 hours ago to 72 hours ahead. That covers yesterday (today's first
  hours are compared with 24 hours earlier) and all of tomorrow.
- These two parameters change only the **hourly** arrays. `daily` stays "today + 6 days".
  Don't use `past_days` instead: it shifts `daily` too, and `daily[0]` is "today" on the weather
  screen.
- `WeatherDataStore.hourly` (the 24-hour forecast strip) finds the current hour in the series, so
  the extra past hours don't change it.
- Sea-level pressure, not surface pressure: it is what forecasts and weather stations report, and
  it does not depend on the altitude of the place.

## Data flow

```
WeatherDataStore.data.hourly ─► usePressure (hook) ─► pressure.utils (pure) ─► PressureCard, Pressure screen
```

- `domain/factors/pressure.ts`: thresholds and the rating of one day, pure functions tested without mocks
  (`domain/factors/__tests__/pressure.test.ts`).
- `features/pressure/utils/pressure.utils.ts`: today and tomorrow, the change shown on the card.
- `utils/pressureUnits.helper.ts`: display units and formatting.
- `features/pressure/hooks/usePressure.ts`: reads the store, memoizes the points and the
  outlook (recalculated when the data or the hour changes). Stores don't import feature code, so
  the calculation lives in the hook, not in `WeatherDataStore`.

## Time

- The weather request uses `timezone: "GMT"`, so hourly times come in UTC without a suffix
  (`2026-12-02T20:00`). `toHourlyPoints` parses them as UTC into epoch ms.
- **Days are local days**: "today" and "tomorrow" run from local midnight to local midnight
  (`getDayBounds` in `domain/time/localDay.ts`), so they match what the user calls today.
- Tests build points from the local midnight of the test run, so they pass in any time zone.

## How a change is rated

For each day (`calcDayPressure`):

1. **24-hour change**: for every hour of the day, pressure minus the pressure 24 hours earlier.
   The largest one by absolute value is kept (`findMaxChange`).
2. **3-hour change**: the same over 3 hours, i.e. the sharpest jump (a passing front).
3. Each is rated `calm` / `moderate` / `strong` by its absolute value; the day's level is the
   worse of the two. A drop and a rise count alike.
4. A change counts for the day it **ends** in, so the window may start the day before.

Default thresholds (`DEFAULT_PRESSURE_THRESHOLDS`, in hPa):

| Window | Moderate from | Strong from |
|---|---|---|
| 24 hours | 5 hPa (≈ 3.8 mm Hg) | 8 hPa (≈ 6 mm Hg) |
| 3 hours | 3 hPa (≈ 2.3 mm Hg) | 6 hPa (≈ 4.5 mm Hg) |

These are **a starting point, not a medical norm**. In meteorology a change of 6 hPa or more in
3 hours is called rapid; advice for weather-sensitive people usually calls 5–8 hPa a day
noticeable. There is no agreed threshold, and people react differently.

The card shows one change per day (`getMainChange`): the 3-hour jump when it is rated worse than
the 24-hour change, otherwise the 24-hour change.

### Personal thresholds (planned)

The thresholds are a parameter of the helpers, not constants inside them, so that they can later
come from the user's own data. The idea, not decided yet:

- a sensitivity setting (low / normal / high) that scales the defaults;
- later, the same comparison as the storm analysis in the statistics: average pain on diary days
  grouped by the day's pressure change, the group where pain rises noticeably becomes the personal
  threshold. It needs past pressure for each note's day (Open-Meteo archive API plus the note's
  location or a home location), a minimum number of days per group, a "no clear link" result,
  and some "felt fine" notes, otherwise there are no calm days to compare with.

See [roadmap](roadmap.md), section 4.

## Units

All calculations and thresholds are in hPa. Display units depend on the app language
(`getPressureUnit`): mm Hg for Russian, hPa otherwise. Levels are shown as whole numbers
(`formatPressure`), changes with a sign and one decimal (`formatPressureDelta`).

## Colors

Levels reuse the Kp tokens (`FACTOR_LEVEL_COLORS` in `shared/components/weatherFactor/levelColors.ts`, shared by all weather factors):
calm `$kpQuiet`, moderate `$kpActive`, strong `$kpG3`. The chart line is `$chartPressure` in
`themes.ts` (light and dark shades); the chart (`shared/components/weatherFactor/HourlyChart.tsx`, shared by all
weather factor screens) reads it through `useTheme()`, because SVG doesn't understand tokens. Axis colors come from `useChartTheme()` of the statistics.

## Wording

Keep the text careful: changes "may be felt", the screen says the levels are general guidelines,
not a medical assessment. No promises about symptoms.

## Known limitations

- Only today and tomorrow are rated; the chart shows the whole series, 48 hours back and 72 hours ahead.
- Pressure is not compared with the diary yet: that needs the note's location (see above).
- Temperature swings and humidity are done (see [temperature.md](temperature.md), [humidity.md](humidity.md)); all factors together are the weather load (see [weatherLoad.md](weatherLoad.md)).
- No HTTP cache yet, so every weather load fetches the extra 120 hourly values again.
