# Air quality: data, rating and the air quality screen

## Why this exists

Polluted air has a clearer effect on health than any other weather factor in the app. Large studies and
meta-analyses link short-term rises of fine particles (PM2.5, PM10), ozone and nitrogen dioxide with asthma
and COPD flare-ups, emergency visits and hospital admissions, usually the same day or 1–3 days later. Sulphur
dioxide narrows the airways of people with asthma within minutes. The WHO, the European Environment Agency
(EEA), the US EPA and the asthma guidelines (GINA) all treat it as a trigger to avoid.

The "Air quality" card on the weather screen (below humidity) rates today and tomorrow for sensitive people;
the screen behind it (`app/airQuality`) shows the details. It is a separate feature from [pollen](pollen.md),
which comes from the same API.

## Data

- Source: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
  (`https://air-quality-api.open-meteo.com/v1/air-quality`), keyless, free for non-commercial use.
  It serves the CAMS forecasts (Copernicus Atmosphere Monitoring Service): the European model at about
  11 km for Europe and the global model at about 45 km elsewhere.
- One extra request with the weather, for the same location: hourly, `past_hours=48`,
  `forecast_hours=72`, `timezone=GMT` (times in UTC without a suffix, like the forecast). Variables:
  - `european_aqi`: the European AQI;
  - `european_aqi_pm2_5`, `_pm10`, `_nitrogen_dioxide`, `_ozone`, `_sulphur_dioxide`: each pollutant's sub-index;
  - `pm2_5`, `pm10`, `nitrogen_dioxide`, `ozone`, `sulphur_dioxide`: concentrations, µg/m³;
  - six pollen types, used by [pollen](pollen.md).
- The European AQI is available worldwide (checked for Moscow and New York); only pollen is Europe-only.
- Not requested: `us_aqi` (another scale with other bands; one scale is enough), carbon monoxide (not part
  of the EAQI, rarely an outdoor problem), dust and aerosol depth (dust is already part of PM10), UV.
- Air quality data is hourly; the API's `current` block would also be hourly, so the current hour is taken
  from the hourly series like for the other factors.

## Data flow

```text
OpenMeteoAirQualityApi ─► AirQualityService ─► AirQualityStore (appStore.weather.airQualityStore)
                                                   ├─► useAirQuality ─► airQuality.utils ─► AirQualityCard, AirQuality screen
                                                   └─► usePollen ─► pollen.utils ─► PollenCard, Pollen screen
```

- API client: `src/infrastructure/api/rest/openMeteoAirQuality/` (notes in its README); request and
  response types in `src/types/weather/AirQualityRequest.ts` / `AirQualityResponse.ts`.
- `src/services/airQuality/`: request variables (`airQuality.constants.ts`) and the mapping to
  `AirQualityData` (by pollutant and pollen type; every series as long as `time`, missing values are null).
- `AirQualityStore` is loaded in `useWeatherData` together with the weather and NOAA data. It never
  throws: a failure is kept in `error` and the earlier data stays, so the weather screen is not blocked
  by the air quality API. The screens can retry the last location (`retry`).
- `features/airQuality/`: `AirQuality.tsx` (screen), `components/AirQualityCard.tsx`,
  `AirQualityDayCard.tsx`, `PollutantGuidelineRows.tsx`, `hooks/useAirQuality.ts`; pure helpers in
  `utils/airQuality.utils.ts` (tested in `__tests__/airQuality.utils.test.ts`) and the band colors in
  `utils/eaqiColors.ts`.
- `domain/factors/airQuality.ts`: thresholds and the day's level by the European AQI (`calcDayAqi`).
- Shared with the other factors: `domain/factors/hourlySeries.ts` (`findCurrentPoint`, `summarizeRange`),
  `domain/factors/level.ts`, `utils/openMeteoSeries.helper.ts` (`toHourlyPoints`), and
  `shared/components/weatherFactor/` (`FactorCard`, `FactorDayRow`, `FactorValueRow`, `HourlyChart`,
  `zeroBasedDomain` for axes from 0). The pollutant list is in `domain/factors/airPollutant.ts`.

## The European AQI

The index takes the five pollutants, gives each a sub-index and uses the **worst** one. The pollutant with
the highest sub-index is shown as the main one, so the user sees what drives it (smoke and heating → PM2.5,
traffic → NO₂, sunny afternoons → ozone).

Bands, as Open-Meteo computes them:

| Band | Index | Advice for sensitive people (EEA) |
| --- | --- | --- |
| Good | 0–20 | usual outdoor activities |
| Fair | 20–40 | usual outdoor activities |
| Moderate | 40–60 | consider reducing intense outdoor activity if symptoms appear |
| Poor | 60–80 | consider reducing physical activity, especially outdoors, if symptoms appear |
| Very poor | 80–100 | reduce physical activity, especially outdoors (others: consider reducing) |
| Extremely poor | 100+ | avoid physical activity outdoors (others: reduce) |

"Sensitive people" in the EEA's wording: people with asthma or other lung or heart conditions, children
and older people. The app shows the advice of the current band in the "Now" block.

## How a day is rated

For each local day (`calcDayAirQuality`):

1. The index over the day's hours (`summarizeRange`, at least 18 hourly values).
2. **The worst hour decides the band and the level.** Levels for sensitive people
   (`DEFAULT_AIR_QUALITY_THRESHOLDS`) follow the EEA advice above: calm up to "fair", moderate from 40
   ("moderate"), strong from 60 ("poor"). The card's dot shows the level; the wording is the band.
3. **Main pollutant**: the one with the highest sub-index in the worst hour.
4. **Hours with the index from 40**: how long the air stays at least moderate.
5. **Cleanest daytime hours**: the 3 consecutive hours between 07:00 and 22:00 with the lowest highest
   index (`findCleanestWindow`; the earliest on a tie). For today only hours from the current one on.
   A practical hint for a walk or airing the room; shown only when the day is not calm.
6. **Pollutants against the WHO guidelines** (2021, short-term levels): 24-hour mean of PM2.5 (15 µg/m³),
   PM10 (45), NO₂ (25), SO₂ (40); for ozone the day's highest 8-hour mean (100), with the windows that end
   during the day, as the WHO and the EU define it (the first one starts at 17:00 the day before;
   `maxEightHourMean`, at least 18 complete windows). A value above its guideline is amber.

The current hour is rated the same way by its own index (`calcCurrentAirQuality`).

The thresholds are a parameter of the helpers, so personal thresholds can replace them later
(see [pressure.md](pressure.md#personal-thresholds-planned)).

### Nuances

- **The WHO guidelines are stricter than the index.** They are the levels above which harm is seen in
  studies, and the WHO allows exceeding the 24-hour ones on 3–4 days a year. A "fair" day can still have
  PM2.5 above 15 µg/m³; that's why the pollutants are shown separately.
- **The day's worst hour** decides, as for the other factors. One bad hour and a whole bad day look the
  same by level; the hours count tells them apart.
- **Ozone** forms in sunlight, so it is highest on sunny summer afternoons and low at night and in winter.
  It is the one pollutant that is often worse outside cities.
- **The index is not personal.** People react differently; the app gives the EEA advice and a
  disclaimer, and says that a doctor's asthma action plan comes first.

## What it doesn't cover

- **Local sources and indoor air.** The data is a model for an area of 10–45 km. Next to a busy road,
  near wood or coal heating, or indoors the air can be very different. Local wildfire smoke can be missed
  or late in the model.
- **Pollen** has its own card and screen ([pollen.md](pollen.md)), although it comes from the same request.
- **Cold or very dry air and exercise**, which also trigger asthma, and **thunderstorm asthma** (storms in
  the pollen season) are not rated; the screen mentions them.
- No US AQI or national indices.

## Screen

- Card on the weather screen: the current index in its band color with the band name; today and tomorrow
  with the level dot, the band of the worst hour, "up to N" and the main pollutant. Hidden without data.
- Screen (`features/airQuality/AirQuality.tsx`):
  - **Now**: the index in its band color, the band, advice for sensitive people, the main pollutant and
    the current concentration of each pollutant;
  - **Today / Tomorrow**: worst hour (index, time, main pollutant), hours with the index from 40,
    cleanest daytime hours, pollutants against the WHO guidelines;
  - **Charts**: hourly index; PM2.5 and PM10; NO₂, O₃ and SO₂ (µg/m³). All axes start at 0 so the height
    shows how much there is; the whole series with a "now" line;
  - how the air is rated: the bands with their colors, levels, WHO guidelines, cleanest hours, limits,
    what isn't covered, the asthma action plan note and the disclaimer.
- While the data loads the screen shows a loader; on an error, a retry button.

## Colors

- Bands use the Kp scale tokens, close to the EEA's green → red with purple for "extremely poor"
  (`EAQI_CATEGORY_COLORS`): `$kpQuiet`, `$kpUnsettled`, `$kpActive`, `$kpG2`, `$kpG4`, `$kpG5`.
- Levels use `FACTOR_LEVEL_COLORS` like the other factors.
- Chart lines (`themes.ts`, light and dark): `$chartAqi`, `$chartPm25` / `$chartPm10` (purple / amber),
  `$chartNitrogenDioxide` / `$chartOzone` / `$chartSulphurDioxide` (brown / blue / pink). Every color has
  at least 4:1 contrast with the card surface.

## Known limitations

- Only today and tomorrow are rated.
- Not compared with the diary yet: like the other factors, it needs the note's location (Open-Meteo has
  historical air quality, so past days can be fetched).
- `cacheTimeInSeconds` is set to 30 minutes but has no effect until the HTTP cache is implemented.
