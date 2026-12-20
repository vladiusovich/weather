import { Dayjs } from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import {
    calcDayPressure, DayPressure, DEFAULT_PRESSURE_THRESHOLDS, PressureThresholds,
} from "@domain/factors/pressure";

/** Today and tomorrow, by the local calendar of `now` */
export const calcPressureOutlook = (
    points: HourlyPoint[],
    now: Dayjs,
    thresholds: PressureThresholds = DEFAULT_PRESSURE_THRESHOLDS,
): { today: DayPressure; tomorrow: DayPressure } => ({
    today: calcDayPressure(points, now, thresholds),
    tomorrow: calcDayPressure(points, now.add(1, "day"), thresholds),
});
