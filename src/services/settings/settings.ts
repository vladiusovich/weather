import { HourlyRangeRequest, UnitsRequest, WeatherPeriodsRequest } from "@appTypes/weather/MeteoRequest";

export type Settings = WeatherPeriodsRequest & HourlyRangeRequest & UnitsRequest;
