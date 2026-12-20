# Wind: data, direction and the wind screen

## Why this exists

Wind changes how the weather feels and whether it is pleasant to go out. The "Wind" card on the weather
screen (below humidity) shows it now, today and tomorrow; the screen behind it (`app/wind`) has a compass
and every hour until the end of tomorrow.

Unlike the other weather factors, wind has **no calm / moderate / strong levels**: the app doesn't know how
a person feels the wind, so it shows plain figures. The Beaufort number is shown because it describes the
wind itself, not its effect on a person.

## Data

- Source: Open-Meteo forecast, hourly series for the weather screen's location, 10 m above the ground:
  - `wind_speed_10m`: mean speed;
  - `wind_gusts_10m`: the strongest gust of the preceding hour;
  - `wind_direction_10m` (degrees): where the wind blows **from**, 0° is north, 90° is east.
- It comes with the weather; no extra request. The hourly range is 48 hours back to 72 hours ahead
  (see [pressure.md](pressure.md#data)), so today and tomorrow are complete.
- **Units: m/s in both languages.** The API answers in km/h by default, so the request has
  `wind_speed_unit: "ms"`. A test checks it: without the parameter the figures would be 3.6 times too high
  and still look plausible.

## Data flow

```text
WeatherDataStore.data.hourly ─► useWind (hook) ─► wind.utils (pure) ─► WindCard, Wind screen
WeatherDataStore.data.hourly ─► upcomingHours.utils (pure) ─► HourlyForecast (wind row of the 24-hour strip)
```

- `features/wind/`: `Wind.tsx` (screen), `components/WindCard.tsx` (card on the weather screen),
  `WindNow.tsx` with `WindCompass.tsx`, `WindHours.tsx`, `WindDayCard.tsx`; `hooks/useWind.ts` (data),
  `hooks/useWindFormat.ts` (texts).
- Pure helpers in `features/wind/utils/`: `wind.utils.ts` (hours, days, Beaufort, prevailing direction) and
  `compass.utils.ts` (which way the arrow turns), tested in `__tests__/wind.utils.test.ts`.
- Shared with the hourly strip: `utils/wind.helper.ts` (compass points, calm) and
  `shared/components/windArrow/WindArrow.tsx`.

## Rules

- **Arrow and letters.** The arrow points where the wind blows **to**, the letters say where it blows
  **from**, as in forecasts: for "NW" the arrow points south-east.
- **Compass points**: the nearest of eight, so 107° is "E" and 113° is "SE". The exact degrees are on the screen.
- **Calm**: below 0.3 m/s (`CALM_SPEED`, Beaufort 0) the direction means nothing. There is no arrow, and the
  screen says "Calm".
- **Beaufort** (`toBeaufort`) is taken from the mean speed, not from gusts, as the scale is defined.
- **A day** (`calcDayWind`) is a local day with at least 18 hourly values (`MIN_HOURS_PER_DAY`): the range of
  the mean speed, the strongest gust with its hour (the first one if several are equal) and the prevailing
  direction.
- **Prevailing direction** (`calcPrevailingDirection`): hours are added up as vectors weighted by speed. A
  plain mean of 350° and 10° would give 180°, the opposite of the truth. When opposite winds cancel out
  (less than 10% is left), there is no prevailing direction and no arrow.

## Screen

- **Compass**: north is always up; it doesn't follow the phone. Below it: speed, direction in words, gusts,
  degrees, Beaufort number.
- **By hour**: from the current hour to the end of tomorrow. A press on an hour shows it on the compass; the
  arrow takes the shorter way, also across north (`turnTo`), and follows the system "reduce motion" setting.
  The weekday instead of "00:00" marks where tomorrow starts. When a picked hour has passed, the compass goes
  back to now.
- **Bars**: speed and gusts on one scale for the whole strip, up to the strongest gust but at least 10 m/s
  (`MIN_SCALE_SPEED`), so a light breeze doesn't look like a storm.
- **Today / Tomorrow**: speed range, prevailing direction, the strongest gust and its time.

On the weather screen, each hour of the hourly forecast also has an arrow and a speed. There "feels like"
(`apparent_temperature`) took the place of relative humidity, which is on the humidity card.

## Known limitations

- Model wind at 10 m in an open area: between buildings it can be much weaker or stronger.
- "Around 15:00" for a gust means the hour that ended at 15:00.
- Only today and tomorrow are shown.
- No wind warnings, and no comparison with the diary.
