import { DailyValue } from "../types/DiaryHealthStatisticItem";
import { dayKeyToDate } from "../utils/statistic.utils";

/** SVG needs raw colors, not Tamagui tokens */
export const CHART_COLORS = {
    pain: "#76b537",
    kp: "#a78bfa",
} as const;

export const PAIN_DOMAIN: [number, number] = [0, 10];
export const KP_DOMAIN: [number, number] = [0, 9];

export const toPoints = (series: DailyValue[]) => series.map(i => ({ x: dayKeyToDate(i.day), y: i.value }));
