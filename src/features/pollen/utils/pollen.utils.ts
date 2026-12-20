import { Dayjs } from "dayjs";
import {
    calcDayPollen, DayPollen, DEFAULT_POLLEN_THRESHOLDS, MIN_POLLEN, PollenSeries, PollenThresholds,
} from "@domain/factors/pollen";
import { POLLEN_TYPES, PollenType } from "@domain/factors/pollenType";

/** Types with a value of at least `MIN_POLLEN` at any hour of the series: the ones worth a chart */
export const activePollenTypes = (series: PollenSeries): PollenType[] =>
    POLLEN_TYPES.filter(type => series[type].some(p => p.value >= MIN_POLLEN));

/** Today and tomorrow, by the local calendar of `now` */
export const calcPollenOutlook = (
    series: PollenSeries,
    now: Dayjs,
    thresholds: PollenThresholds = DEFAULT_POLLEN_THRESHOLDS,
): { today: DayPollen; tomorrow: DayPollen } => ({
    today: calcDayPollen(series, now, thresholds),
    tomorrow: calcDayPollen(series, now.add(1, "day"), thresholds),
});

/** Grains/m³: whole numbers, one decimal below 10: 4.26 -> "4.3", 123.4 -> "123" */
export const formatPollen = (value: number): string =>
    (value < 10 ? `${Math.round(value * 10) / 10}` : `${Math.round(value)}`);
