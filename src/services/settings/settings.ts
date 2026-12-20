import { HourlyRangeRequest, TimeRequest, UnitsRequest, WeatherPeriodsRequest } from "@appTypes/weather/MeteoRequest";

export type Settings = WeatherPeriodsRequest & HourlyRangeRequest & UnitsRequest & TimeRequest;
