# Temperature swings: data, levels and the temperature screen

## Why this exists

Besides pressure, weather-sensitive people often react to a sudden change of the weather: a sharp
cold snap or a quick warming. The app compares the mean temperature of today and tomorrow with the
day before and shows the result in two places: the "Temperature swings" card on the weather screen
and the screen behind it (`app/temperature`). It is the second weather factor after
[pressure](pressure.md) and follows the same structure.

## Data

- Source: Open-Meteo forecast, hourly `temperature_2m` (air temperature at 2 m, °C) for the
  weather screen's location. It comes with the weather; no extra request.
- The hourly series runs from 48 hours ago to 72 hours ahead (`past_hours` / `forecast_hours` in
  `openMeteo.constants.ts`, see [pressure.md](pressure.md#data)). That covers all of yesterday
  (today is compared with it) and all of tomorrow.
- Units are always °C: the request doesn't set `temperature_unit`, like the rest of the weather screen.

## Data flow

```
WeatherDataStore.data.hourly ─► useTemperature (hook) ─► temperature.utils (pure) ─► TemperatureCard, Temperature screen
```

- `domain/factors/temperature.ts`: thresholds, day summaries and levels, tested in
  `domain/factors/__tests__/temperature.test.ts`.
- `features/temperature/utils/temperature.utils.ts`: today and tomorrow, the direction of a change.
- Each weather factor is a separate feature (`features/pressure`, `features/temperature`,
  `features/humidity`) and they don't import each other. Code shared by them lives outside the
  features, with tests in the `__tests__/` next to it:
  - `domain/factors/hourlySeries.ts`: `findCurrentPoint`, `summarizeRange` and `MIN_HOURS_PER_DAY`;
  - `domain/factors/level.ts`: `FactorLevel` (calm / moderate / strong), `getFactorLevel`,
    `getValueLevel`, `worseLevel`;
  - `utils/openMeteoSeries.helper.ts`: `toHourlyPoints` (Open-Meteo UTC times → epoch ms);
  - `utils/temperature.helper.ts`: `formatTemperature`, `formatTemperatureDelta`;
  - `shared/components/weatherFactor/`: `levelColors.ts` (level colors), `HourlyChart.tsx` (the
    hourly chart), `FactorCard`, `FactorDayRow`, `FactorValueRow` (the card on the weather screen
    and its rows).
- `hooks/useTemperatureLevelLabel.ts`: the level's wording, which depends on the direction
  ("noticeable cooling", "sharp warming"); calm has one wording.

## How a swing is rated

For each local day (`calcDayTemperature`):

1. The day's **mean, min and max** over its hourly values (`summarizeRange`). Days are local:
   midnight to midnight by the phone's time zone, as for pressure.
2. A day counts only with at least 18 hourly values (`MIN_HOURS_PER_DAY`): a mean of a few
   hours (only the night, say) would look like a swing. 18 also accepts the 23- and 25-hour days
   when clocks change.
3. The **change** is the day's mean minus the previous day's mean. It is rated by its absolute
   value; warming and cooling count alike, only the wording differs.

Default thresholds (`DEFAULT_TEMPERATURE_THRESHOLDS`, change of the day mean):

| Level | From |
|---|---|
| Noticeable (moderate) | 6 °C |
| Sharp (strong) | 10 °C |

Like the pressure thresholds, these are **a starting point, not a medical norm**. Biometeorology
calls a day-to-day change of the mean temperature of several degrees noticeable, but there is no
agreed threshold. The thresholds are a parameter of the helpers, so personal thresholds can
replace them later (see [pressure.md](pressure.md#personal-thresholds-planned)).

Why day means and not the largest hourly change: the daily cycle alone moves the temperature by
5–15 °C between night and afternoon, so hour-to-hour changes say little about a change of the
weather. The mean of a whole day removes that cycle.

## Screen

- Card on the weather screen (under the pressure card): current temperature, today's and
  tomorrow's level with the change of the mean.
- Screen: current temperature; for today and tomorrow the day mean with its min…max, the
  previous day's mean and the change; the hourly chart (`$chartTemperature` in `themes.ts`);
  how swings are rated, with the same disclaimer as pressure.

## Known limitations

- Only the mean temperature: humidity and wind (felt temperature) are not taken into account. Humidity is rated separately as mugginess (see [humidity.md](humidity.md)).
- Not compared with the diary yet: like pressure, it needs the note's location.
- Together with the other factors it is part of the weather load (see [weatherLoad.md](weatherLoad.md)).
