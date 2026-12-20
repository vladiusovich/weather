import dayjs from "dayjs";

/** Format of a day key. Keys compare as plain strings: a later day is greater */
export const DAY_KEY_FORMAT = "YYYY-MM-DD";

/** Local calendar day of a moment, "YYYY-MM-DD" */
export const toDayKey = (date: dayjs.ConfigType): string => dayjs(date).format(DAY_KEY_FORMAT);

/** The middle of a local day, e.g. the X coordinate of a daily value on a chart */
// dayjs parses a date-only string in local time (unlike `new Date`)
export const dayKeyToDate = (day: string): Date => dayjs(day).hour(12).toDate();

/** First day of a period of `days` local days that ends today, today included */
export const getLastDaysStart = (days: number, now: dayjs.ConfigType = new Date()): string =>
    toDayKey(dayjs(now).subtract(days - 1, "day"));

/** Epoch ms of the local day [start, end) that contains the moment; 23 or 25 hours long when clocks change */
export const getDayBounds = (date: dayjs.ConfigType): { start: number; end: number } => {
    const start = dayjs(date).startOf("day");
    return { start: start.valueOf(), end: start.add(1, "day").valueOf() };
};
