# NOAA Space Weather Prediction Center (SWPC)

The Space Weather Prediction Center is part of the US National Oceanic and Atmospheric Administration (NOAA) and its National Weather Service. It is the official US source of space weather forecasts, watches, warnings and alerts, and maintains the NOAA space weather scales (G for geomagnetic storms, S for solar radiation storms, R for radio blackouts).

Its data service publishes ready-made JSON products without an API key or registration. The data is a US government work and is in the public domain.

What the app uses:

- `products/noaa-planetary-k-index-forecast.json` — planetary Kp in 3-hour steps: the past week (`observed` / `estimated`) and the ~3-day forecast (`predicted`)
- `products/alerts.json` — space weather bulletins of the last days; the service keeps only geomagnetic ones (`WATA`, `WARK`, `ALTK`, `SUMK`, sudden impulse)

Notes:

- Times come in UTC without a zone suffix (`2026-12-03T21:00:00`, `2026-12-03 12:09:35.423`)
- Real-time Kp here is an estimate and can differ from the definitive GFZ Kp by ⅓–1
- There is no versioning or SLA, and SWPC has changed formats before (older products were arrays of string arrays with a header row), so parsing is defensive

- [Data service](https://services.swpc.noaa.gov/)
- [Products and data](https://www.swpc.noaa.gov/products-and-data)
- [NOAA space weather scales](https://www.swpc.noaa.gov/noaa-scales-explanation)
