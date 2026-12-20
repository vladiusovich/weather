import { Dayjs } from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import {
    calcDayTemperature, DayTemperature, DEFAULT_TEMPERATURE_THRESHOLDS, TemperatureThresholds,
} from "@domain/factors/temperature";

/** Today and tomorrow, by the local calendar of `now` */
export const calcTemperatureOutlook = (
    points: HourlyPoint[],
    now: Dayjs,
    thresholds: TemperatureThresholds = DEFAULT_TEMPERATURE_THRESHOLDS,
): { today: DayTemperature; tomorrow: DayTemperature } => ({
    today: calcDayTemperature(points, now, thresholds),
    tomorrow: calcDayTemperature(points, now.add(1, "day"), thresholds),
});

/** "warming" / "cooling" for the wording of a level; null for no change */
export const getTemperatureDirection = (delta: number): "warming" | "cooling" | null => {
    if (delta > 0) return "warming";
    if (delta < 0) return "cooling";
    return null;
};
