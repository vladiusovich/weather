import dayjs from "dayjs";
import { toDayKey } from "@domain/time/localDay";

/**
 * Today in a daily forecast. Not just its first day: after midnight that is yesterday until the next load.
 * The first day is only a fallback, e.g. when the device's clock is in another time zone than the place.
 */
export const findToday = <T extends { time: string }>(daily: T[], now: dayjs.ConfigType): T | undefined => {
    const today = toDayKey(now);
    return daily.find(d => d.time === today) ?? daily[0];
};
