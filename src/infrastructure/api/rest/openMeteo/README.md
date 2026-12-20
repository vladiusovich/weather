# Open-Meteo

Open-Meteo partners with national weather services to bring you open data with high resolution, ranging from 1 to 11 kilometers. Our powerful APIs intelligently select the most suitable weather models for your specific location, ensuring accurate and reliable forecasts.

With our user-friendly JSON API, accessing weather data has never been easier. Whether you're developing an application or seeking weather information for personal use, our APIs provide seamless integration and deliver the data you need in a simple and accessible format.

Experience the precision and convenience of Open-Meteo's Forecast API, providing comprehensive weather information worldwide. Stay informed and make informed decisions with our reliable weather forecasts.

- [API](https://open-meteo.com/en/docs)

## How the app calls it

- Variables are listed in `src/services/weather/openMeteo.constants.ts`; the store adds the location.
- `timezone: "auto"` makes `daily` (min/max, precipitation probability, weather code) cover the days of the place; with GMT they were the days of Greenwich. `timeformat: "unixtime"` keeps all times in UTC whatever the zone is. The service turns them into UTC strings without a suffix (`2026-12-02T20:00`) and the days into `YYYY-MM-DD` (`src/services/weather/utils/openMeteoTime.ts`).
- In zones with a half-hour offset the API labels hours by the whole hours of the zone and drops the rest: in India (UTC+5:30) the value for 18:00 UTC comes as 17:30. `toHourlyTimes` puts it back (checked against the same request with GMT).
- The API uses one offset for the whole answer, the current one, so in the week of a clock change some days are shifted by an hour.
- `past_hours=48` and `forecast_hours=72` set the hourly range for the pressure changes (see [docs/pressure.md](../../../../../docs/pressure.md)). They don't touch `daily`, which stays "today + 6 days". Don't use `past_days`: it shifts `daily` too.
- Hourly `relative_humidity_2m` and `dew_point_2m` feed the humidity screen (see [docs/humidity.md](../../../../../docs/humidity.md)). The API also has daily humidity and dew point aggregates (`relative_humidity_2m_mean/max/min`, `dew_point_2m_mean/max/min`), but the app builds days from hourly values, like for the other factors.
- Hourly `wind_speed_10m`, `wind_gusts_10m` and `wind_direction_10m` feed the wind screen (see [docs/wind.md](../../../../../docs/wind.md)). `wind_speed_unit: "ms"` is required: the default is km/h.
- Free for non-commercial use, with daily request limits.
