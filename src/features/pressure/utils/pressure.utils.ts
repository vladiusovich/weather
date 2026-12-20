import { Dayjs } from "dayjs";
import { HourlyPoint } from "@domain/factors/hourlySeries";
import { compareLevels } from "@domain/factors/level";
import {
    calcDayPressure, DayPressure, DEFAULT_PRESSURE_THRESHOLDS, PressureChange, PressureThresholds,
} from "@domain/factors/pressure";

export type ChangeWindow = "24h" | "3h";

/**
 * The change that explains the day's level, for a one-line summary:
 * the 3-hour jump when it is rated worse than the 24-hour change, otherwise the 24-hour change.
 */
export const getMainChange = (day: DayPressure): { window: ChangeWindow; change: PressureChange } | null => {
    const { change24h, change3h } = day;
    if (change3h && (!change24h || compareLevels(change3h.level, change24h.level) > 0)) {
        return { window: "3h", change: change3h };
    }
    return change24h ? { window: "24h", change: change24h } : null;
};

/** Today and tomorrow, by the local calendar of `now` */
export const calcPressureOutlook = (
    points: HourlyPoint[],
    now: Dayjs,
    thresholds: PressureThresholds = DEFAULT_PRESSURE_THRESHOLDS,
): { today: DayPressure; tomorrow: DayPressure } => ({
    today: calcDayPressure(points, now, thresholds),
    tomorrow: calcDayPressure(points, now.add(1, "day"), thresholds),
});
