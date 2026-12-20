# Weather load: all factors of a day as one level

## Why this exists

Six factors with their own cards don't answer the simple question "what is today like?". The "Weather load"
card above the current weather gives today one level and names what caused it. The screen behind it
(`app/weatherLoad`) shows three days with every factor.

The name is neutral on purpose: the app doesn't know how a person will feel, so it doesn't call a day bad.

## Data flow

```
WeatherDataStore, SpaceWeatherStore, AirQualityStore ─► useWeatherLoad (hook) ─► weatherLoad.utils (pure)
    ─► domain/factors (each factor's day, then calcDayIndex) ─► WeatherLoadCard, Weather load screen
```

- No extra requests: the weather screen has already loaded everything.
- `domain/factors/dayIndex.ts`: the rule. `INDEX_FACTORS` is the list of factors that take part; remove one
  there to leave it out.
- `features/weatherLoad/`: `WeatherLoad.tsx` (screen), `components/`, `hooks/useWeatherLoad.ts` (data),
  `hooks/useFactorDetail.ts` (the figure behind a level), `utils/weatherLoad.utils.ts`.

## How a day is rated

1. Each factor rates the day by its own rules: [pressure](pressure.md), [temperature](temperature.md),
   [humidity](humidity.md), [air quality](airQuality.md), [pollen](pollen.md), and Kp: a G1 storm on the day
   is moderate, G2 and above strong (`DEFAULT_GEOMAGNETIC_THRESHOLDS`).
2. **The worst factor gives the day's level.** Levels are not added up: a sum can't be explained, while "high
   because of pressure" can.
3. The factors that gave the level are the reasons. A calm day has none.

Wind doesn't take part: it has no levels (see [wind.md](wind.md)).

## Missing data

Unknown must not look like calm:

- **No data** (a failed request, a forecast that ends earlier): the factor is not rated, and the card says
  "No data: …". A Kp day needs at least 6 of its 8 slots (`MIN_SLOTS_PER_DAY`).
- **No pollen in the air** is calm. **No pollen forecast at all** (outside Europe) leaves the factor out.
- While a source loads for the first time, the card shows a spinner instead of a level that could be too low.

## Screen

- **The next days**: three days side by side, each with a three-step scale.
- **A card per day**: the worst factors first, each with its figure; a press opens the factor's screen.
- **Three days** (`LOAD_DAYS`): the hourly forecast covers 72 hours, and so does the Kp forecast. Where the
  local date is already ahead, the third day may have no Kp yet.

## Known limitations

- With six factors at least one is often strong, so "High" is frequent. Air quality is rated for sensitive
  people and pollen matters only with an allergy: which factors to keep or make optional is still open.
- Thresholds are general guidelines, the same for everyone.
- Not compared with the diary.
