# Humidity and mugginess: data, levels and the humidity screen

## Why this exists

Humid, heavy air ("духота") is a common complaint of weather-sensitive people, and relative
humidity alone says little about it. The app rates mugginess for today and tomorrow by the dew
point and shows humidity in detail on the "Humidity and mugginess" card below the temperature
card and on the screen behind it (`app/humidity`). The small humidity tile at the top of the
weather screen was removed: the card shows the same current value. It is the third weather factor after
[pressure](pressure.md) and [temperature swings](temperature.md) and follows the same structure.

## Data

- Source: Open-Meteo forecast, hourly series for the weather screen's location, all at 2 m:
  - `relative_humidity_2m` (%): shown on the card and the screen (the hourly forecast strip had it
    before; now it shows "feels like" there, see [wind.md](wind.md#screen));
  - `dew_point_2m` (°C): added for this feature;
  - `temperature_2m` (°C): already requested; drawn next to the dew point and used for the indoor estimate.
- It comes with the weather; no extra request. The hourly range is 48 hours back to 72 hours
  ahead (`past_hours` / `forecast_hours`, see [pressure.md](pressure.md#data)), so today and
  tomorrow are complete.
- The `daily` aggregates that Open-Meteo also offers (`relative_humidity_2m_mean/max/min`,
  `dew_point_2m_mean/max/min`) are **not** used: the request has `timezone: "GMT"`, so they are
  computed over GMT days. Days are built from hourly values by local midnight instead, like the
  other factors.
- Absolute humidity (g/m³) is not provided by the API; the app doesn't show it. The dew point
  carries the same information (the amount of water in the air) in a unit people can compare.

## Data flow

```text
WeatherDataStore.data.hourly ─► useHumidity (hook) ─► humidity.utils (pure) ─► HumidityCard, Humidity screen
```

- The feature lives in `features/humidity/`: `Humidity.tsx` (screen), `components/HumidityCard.tsx`
  (card on the weather screen), `components/HumidityDayCard.tsx`, `hooks/useHumidity.ts`.
- `domain/factors/humidity.ts`: thresholds and the day's level by the dew point (`calcDayDewPoint`).
- `features/humidity/utils/humidity.utils.ts`: day and current-hour calculations, the
  vapour-pressure formula and formatting, tested in `__tests__/humidity.utils.test.ts`.
- Shared with the other weather factors (see [temperature.md](temperature.md#data-flow)):
  `domain/factors/hourlySeries.ts` (`findCurrentPoint`, `summarizeRange`, `MIN_HOURS_PER_DAY`),
  `domain/factors/level.ts` (`getValueLevel` for a value, `getFactorLevel` for a change),
  `utils/openMeteoSeries.helper.ts` (`toHourlyPoints`), `utils/temperature.helper.ts` (`formatTemperature`) and the
  components in `shared/components/weatherFactor/`: `FactorCard`, `FactorDayRow`,
  `FactorValueRow`, `HourlyChart` (several series with a legend, optional fixed Y range) and
  `levelColors`.

## Why the dew point and not relative humidity

Relative humidity is how full the air is *relative to what it can hold at its temperature*.
Warm air holds much more water than cold air, so the same percentage means very different things:

| Air | Relative humidity | Dew point | How it feels |
| --- | --- | --- | --- |
| −5 °C, winter fog | 95% | ≈ −6 °C | damp and cold, not muggy |
| +20 °C, spring | 50% | ≈ 9 °C | comfortable |
| +30 °C, summer | 50% | ≈ 18 °C | humid, sticky |
| +26 °C, after a storm | 85% | ≈ 23 °C | muggy |

The dew point is the temperature at which the air would become saturated. It depends only on the
amount of water in the air, not on the temperature, and it is what decides whether sweat
evaporates well. That's why forecasters use it for mugginess, and so does the app.

## How mugginess is rated

For each local day (`calcDayHumidity`):

1. Mean, min and max of relative humidity and of the dew point over the day's hours
   (`summarizeRange`). A day counts only with at least 18 hourly values (`MIN_HOURS_PER_DAY`).
2. **The level comes from the day's highest hourly dew point** (`getValueLevel`). The value
   itself is rated, not a change, and without `Math.abs`: a dew point of −25 °C is calm, not "strong".
3. **Humid hours**: how many hours of the day have a dew point at or above the moderate
   threshold. The screen shows it when it isn't zero, so one humid hour and a whole muggy day
   look different even with the same level.
4. The current hour is rated the same way by its own dew point (`calcCurrentHumidity`).

Default thresholds (`DEFAULT_HUMIDITY_THRESHOLDS`, dew point):

| Level | Wording (ru / en) | From |
| --- | --- | --- |
| calm | Не душно / Not muggy | below 16 °C |
| moderate | Влажно / Humid | 16 °C |
| strong | Душно / Muggy | 21 °C |

These are **a starting point, not a medical norm**. They follow common forecasting rules of
thumb rather than an official scale: people used to a temperate climate start to notice humid
air from a dew point of about 15–16 °C (≈ 60 °F, "muggy" or "sticky" in US forecasts); from about
18 °C (65 °F) most find it uncomfortable, and from about 21 °C (70 °F) oppressive. People living in
humid climates get used to higher values. The thresholds are a parameter of the helpers, so
personal thresholds can replace them later (see [pressure.md](pressure.md#personal-thresholds-planned)).

### Nuances

- **Cool weather is never muggy.** The dew point can't be higher than the air temperature, so a
  dew point of 16 °C needs at least 16 °C of air. Fog at 100% humidity in November is "not muggy".
- **Heat is not part of the rating.** Dry heat (+32 °C with a dew point of 10 °C) is "not muggy",
  although it is still heat. The calm level is called "not muggy" and not "comfortable" for this
  reason. The temperature itself is covered by [temperature swings](temperature.md) only as a
  day-to-day change; heat stress (heat index, humidex) is not rated.
- **The day's maximum** decides the level, as the largest change does for pressure. A day with a
  single muggy hour is rated muggy; the humid-hours count shows how long it lasts.
- **Relative humidity is shown, not rated.** Its range and mean are on the screen as
  information. Low outdoor humidity is not rated either: in the cold season it says nothing about
  the air at home (see the next point).

### Outdoor vs indoor air

All data is for outdoors (2 m above the ground, a model grid cell of a few kilometres). In the
heating season the air at home is much drier than outdoors: when outdoor air is heated, the
amount of water stays the same but the air can hold much more, so relative humidity drops.

The "Now" block estimates this: the relative humidity of the current outdoor air heated to 22 °C
(`INDOOR_TEMPERATURE`), shown only when it is colder than that outside.

```text
RH_indoor = 100 × E(dew point) / E(22 °C)
E(t) = 6.112 × exp(17.62 × t / (243.12 + t))   hPa, Magnus formula with WMO coefficients
```

Example: −3 °C outside with 90% humidity has a dew point of about −4.4 °C; heated to 22 °C it has
about 17%. It is a lower bound for a room aired with outdoor air: people, cooking, plants and
humidifiers add water, so the real figure is usually higher. Below 0 °C the formula is used over
water, like the dew point it is fed with, so the estimate is approximate.

Stuffiness in an unaired room (CO₂, little fresh air) is a different thing that the app can't see.

## Screen

- Card on the weather screen (under the temperature card): current relative humidity, today's and
  tomorrow's level with the day's highest dew point.
- Screen (`features/humidity/Humidity.tsx`):
  - **Now**: relative humidity, the current level, the dew point, the indoor estimate;
  - **Today / Tomorrow**: the day's highest dew point with its range, relative humidity range and
    mean, humid hours;
  - **Chart "Temperature and dew point"**: both lines in °C on one axis. The gap between them is
    the relative humidity (the lines meet at 100%); the height of the dew point line is the mugginess;
  - **Chart "Hourly relative humidity"**: fixed 0–100% axis, so a flat 90% and a flat 40% don't
    look the same;
  - how mugginess is rated, with the nuances above in short and the same disclaimer as pressure.

Both charts show the whole series (48 hours back, 72 hours ahead) with a vertical "now" line.

## Colors

Levels use `FACTOR_LEVEL_COLORS` like the other factors. Chart lines are theme tokens in
`themes.ts`: `$chartTemperature` (shared with the temperature screen), `$chartDewPoint` and
`$chartHumidity`, with light and dark shades. The temperature and dew point pair was checked
for colorblind separation, and every color for at least 3:1 contrast with the card surface
without being too pale; to pass in dark mode, `$chartTemperature` dark changed from `#FFB74D`
(too light) to `#E07B28`.

## Known limitations

- Only today and tomorrow are rated.
- Heat stress (temperature and humidity together) is not rated; see the nuances above.
- Not compared with the diary yet: like pressure, it needs the note's location.
- The indoor estimate assumes 22 °C and no indoor moisture sources.
