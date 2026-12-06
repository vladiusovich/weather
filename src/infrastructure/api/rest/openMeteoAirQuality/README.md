# Open-Meteo Air Quality API

Open-Meteo's air quality endpoint serves the CAMS forecasts (Copernicus Atmosphere Monitoring Service):
the European model at about 11 km for Europe, the global model at about 45 km elsewhere, and the CAMS
European pollen forecast. No API key; free for non-commercial use with daily request limits, like the
weather forecast.

- [API](https://open-meteo.com/en/docs/air-quality-api)

## How the app calls it

- Base URL `https://air-quality-api.open-meteo.com/v1`, path `/air-quality`, a separate host from the
  forecast (`api.open-meteo.com`).
- Variables are listed in `src/services/airQuality/airQuality.constants.ts`: `european_aqi` and the
  sub-index of each pollutant (`european_aqi_pm2_5`, `_pm10`, `_nitrogen_dioxide`, `_ozone`,
  `_sulphur_dioxide`), concentrations in µg/m³ (`pm2_5`, `pm10`, `nitrogen_dioxide`, `ozone`,
  `sulphur_dioxide`) and six pollen types in grains/m³ (`alder_pollen`, `birch_pollen`, `grass_pollen`,
  `mugwort_pollen`, `olive_pollen`, `ragweed_pollen`). They are sent comma-separated in `hourly`.
- `past_hours=48`, `forecast_hours=72` and `timezone=GMT`, like the forecast: the same hourly range and
  times in UTC without a suffix (`2026-12-06T22:00`). The 8-hour ozone means of today need yesterday's evening.
- Pollen exists only in the European domain: elsewhere every pollen value is null; in Europe out of season
  the values are 0.
- `current` is not requested: here it is hourly anyway, and the app takes the current hour from the series.
- The European AQI bands (0–20 good … above 100 extremely poor) are Open-Meteo's; see
  [docs/airQuality.md](../../../../../docs/airQuality.md).
