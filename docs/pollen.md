# Pollen: data, levels and the pollen screen

## Why this exists

Pollen is the main trigger of seasonal allergic rhinitis and of many asthma flare-ups in spring and
summer; its link to symptoms is not in doubt. Pollen and air pollution also work together: ozone and NO₂
irritate the airways and make pollen more allergenic. The "Pollen" card on the weather screen (below air
quality) rates today and tomorrow; the screen behind it (`app/pollen`) shows each plant. It is a separate
feature from [air quality](airQuality.md), although the data comes from the same request.

## Data

- Source: the Open-Meteo Air Quality API, which serves the CAMS European pollen forecast (about 11 km).
  Six types, grains per m³, hourly: `alder_pollen`, `birch_pollen`, `grass_pollen`, `mugwort_pollen`,
  `olive_pollen`, `ragweed_pollen`. Same request as air quality (48 hours back, 72 hours ahead, GMT);
  see [airQuality.md](airQuality.md#data) for the request and the data flow.
- **Europe only.** Outside the European domain every value is null (checked for New York). In Europe out
  of season the values are zero (checked for Moscow in December; in May birch reached about 2,000 grains/m³).
  In both cases the card is hidden. The screen tells them apart: no values → the forecast covers Europe
  only; zeros for the whole series → "No pollen data".
- Not in the forecast: hazel, oak, plane, cypress, nettle, ash, mould spores (Alternaria, Cladosporium).

## Data flow

```text
AirQualityStore.data.hourly.pollen ─► usePollen (hook) ─► pollen.utils (pure) ─► PollenCard, Pollen screen
```

- `features/pollen/`: `Pollen.tsx` (screen), `components/PollenCard.tsx` (card on the weather screen),
  `PollenDayCard.tsx`, `PollenChart.tsx`, `hooks/usePollen.ts`; pure helpers in `utils/pollen.utils.ts`,
  tested in `__tests__/pollen.utils.test.ts`.
- `domain/factors/pollen.ts`: thresholds, the rating of one day (`calcDayPollen`) and whether the place has a
  forecast (`hasPollenData`).
- Shared code as for the other factors: `domain/factors/hourlySeries.ts`, `domain/factors/level.ts`,
  `utils/openMeteoSeries.helper.ts`, `shared/components/weatherFactor/`. The pollen types are in
  `domain/factors/pollenType.ts`.

## How pollen is rated

For each local day (`calcDayPollen`):

1. For each type: the **daily mean** (the level), the peak hour and its value. At least 18 hourly values.
2. A type is listed only with a peak of at least 1 grain/m³ (`MIN_POLLEN`), worst first.
3. **The day's level is the worst type's level.** A day with no type listed (no data or no
   pollen) has no level and reads "No data"; "Low" means there is some pollen.
4. **The main type**: the highest level, then the highest share of its own "high" threshold, so 40 grass
   (of 50) comes before 40 birch (of 80). The card shows it.

Why the daily mean and not the peak: monitoring networks report pollen as daily means (Hirst-type traps),
and the published symptom thresholds are daily means. The hourly peak can be several times higher; the
screen shows it under each type.

Default thresholds (`DEFAULT_POLLEN_THRESHOLDS`, daily mean, grains/m³):

| Type | Moderate from | High from |
| --- | --- | --- |
| Alder | 10 | 80 |
| Birch | 10 | 80 |
| Olive | 50 | 200 |
| Grasses | 10 | 50 |
| Mugwort | 10 | 30 |
| Ragweed | 5 | 20 |

Levels: calm "Low" / "Низкий", moderate "Moderate" / "Средний", strong "High" / "Высокий".

These are **a starting point, not a medical norm**. "Moderate" is roughly where sensitive people start
to react; "high" is where most people allergic to the plant have symptoms. Published values differ a lot
between studies and countries: for birch symptoms start at about 10–80 grains/m³, for grass at about
10–50, ragweed is the most potent (about 5–20), olive needs much more. National services use different
scales too. The thresholds are a parameter of the helpers, so personal thresholds can replace them later:
for pollen this matters more than for any other factor, since a person usually reacts to one or two
plants only (see [roadmap](roadmap.md)).

### Nuances

- **Hourly peaks.** A day with a low mean can have a few bad hours; the peak is shown for each type.
- **Rain** washes pollen out; dry, warm, windy days carry more. The forecast includes the weather.
- **Thunderstorm asthma**: a storm in the pollen season breaks pollen into small particles that reach the
  lungs and can cause severe asthma attacks, even in people with only hay fever. Not rated; the screen
  mentions it.
- **Cross-reactions**: people allergic to birch often react to alder and hazel (hazel is not in the
  forecast), and in the season some foods (apples, nuts, stone fruit) can make the mouth itch
  (oral allergy syndrome). Mentioned on the screen as information.

## Screen

- Card on the weather screen: the main type of today in the title row (when it is not low); today and
  tomorrow with the level and "Type, N/m³". Hidden when neither day has pollen
  (no forecast for the place, or out of season).
- Screen (`features/pollen/Pollen.tsx`):
  - **Today / Tomorrow**: the level and every type in the air with its daily mean (level color) and
    "peak N at HH:mm";
  - **Charts**: one per type that reaches 1 grain/m³ at some hour of the series, axis from 0, "now" line;
    a type without pollen has none;
  - how pollen is rated: the thresholds of each type, peaks, weather and thunderstorms, types not in the
    forecast, model limits, personal sensitivity, the disclaimer.
- Loader while loading, retry on an error, a "Europe only" message without a forecast, "No pollen data" when
  every value is zero.

## Colors

Levels use `FACTOR_LEVEL_COLORS`. The chart line is `$chartPollen` (green, light and dark), one chart per
type, so no type colors are needed.

## Known limitations

- Six types only, Europe only, model data (no local station counts).
- No choice of "my allergens" yet: every type is rated; the main type is the worst one, not necessarily
  the one the user reacts to. Planned with personal thresholds.
- Only today and tomorrow are rated; the CAMS pollen forecast runs about 4 days ahead.
- Not compared with the diary yet.
