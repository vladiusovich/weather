import { DailyValue } from "../types/DiaryHealthStatisticItem";
import { dayKeyToDate } from "../utils/statistic.utils";

export const PAIN_DOMAIN: [number, number] = [0, 10];
export const KP_DOMAIN: [number, number] = [0, 9];

export const toPoints = (series: DailyValue[]) => series.map(i => ({ x: dayKeyToDate(i.day), y: i.value }));
