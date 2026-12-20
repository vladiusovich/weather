import dayjs from "dayjs";
import { toDayKey } from "@domain/time/localDay";
import { SHORT_DATE_FORMAT, TIME_FORMAT } from "@utils/datetime.helper";

/** Local time of a load; with the date when it was not today */
export const formatUpdatedAt = (updatedAt: number, now: dayjs.ConfigType): string => {
    const isToday = toDayKey(updatedAt) === toDayKey(now);
    return dayjs(updatedAt).format(isToday ? TIME_FORMAT : `${SHORT_DATE_FORMAT} ${TIME_FORMAT}`);
};
