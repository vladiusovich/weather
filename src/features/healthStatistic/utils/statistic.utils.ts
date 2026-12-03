import dayjs from "dayjs";
import { DiaryHealthItem } from "../types/DiaryHealthItem";
import { DailyValue, ImpactGroup, StatisticPeriod, StormImpact, Trend } from "../types/DiaryHealthStatisticItem";

const DAY_FORMAT = "YYYY-MM-DD";

/** A change of the average pain smaller than this is "stable" */
export const TREND_THRESHOLD = 0.5;

export const PERIOD_DAYS: Record<Exclude<StatisticPeriod, "all">, number> = {
    week: 7,
    month: 30,
};

/** Local calendar day of an ISO date, "YYYY-MM-DD" */
export const toDayKey = (date: string | Date): string => dayjs(date).format(DAY_FORMAT);

/** The middle of a local day, used as the chart X coordinate of a daily value */
// dayjs parses a date-only string in local time (unlike `new Date`)
export const dayKeyToDate = (day: string): Date => dayjs(day).hour(12).toDate();

/** Pain of one note: the average over its symptoms, 0 for a "feeling good" note */
export const getNoteScore = (note: DiaryHealthItem): number => {
    if (note.symptoms.length === 0) return 0;

    const sum = note.symptoms.reduce((acc, s) => acc + s.strengthOfPain, 0);
    return sum / note.symptoms.length;
};

const groupNotesByDay = (notes: DiaryHealthItem[]): Map<string, DiaryHealthItem[]> => {
    const byDay = new Map<string, DiaryHealthItem[]>();

    notes.forEach((note) => {
        const d = dayjs(note.date);
        if (!d.isValid()) return;

        const key = d.format(DAY_FORMAT);
        const list = byDay.get(key) ?? [];
        list.push(note);
        byDay.set(key, list);
    });

    return byDay;
};

const toSortedSeries = (byDay: Map<string, number>): DailyValue[] => {
    return [...byDay.entries()]
        .map(([day, value]) => ({ day, value }))
        .sort((a, b) => a.day.localeCompare(b.day));
};

/** Average pain per day. Every note counts, "feeling good" notes count as 0 */
export const buildOverallSeries = (notes: DiaryHealthItem[]): DailyValue[] => {
    const result = new Map<string, number>();

    groupNotesByDay(notes).forEach((dayNotes, day) => {
        const sum = dayNotes.reduce((acc, n) => acc + getNoteScore(n), 0);
        result.set(day, sum / dayNotes.length);
    });

    return toSortedSeries(result);
};

/**
 * Pain of one symptom per day: the strongest value of that day.
 * A day with notes that do not mention the symptom counts as 0 (the symptom was absent).
 */
export const buildSymptomSeries = (notes: DiaryHealthItem[], symptomId: string): DailyValue[] => {
    const result = new Map<string, number>();

    groupNotesByDay(notes).forEach((dayNotes, day) => {
        const max = dayNotes.reduce((acc, n) => {
            const s = n.symptoms.find(i => i.id === symptomId);
            return s ? Math.max(acc, s.strengthOfPain) : acc;
        }, 0);
        result.set(day, max);
    });

    return toSortedSeries(result);
};

/** Symptoms mentioned at least once, the most frequent first */
export const listSymptoms = (notes: DiaryHealthItem[]): { id: string; name: string }[] => {
    const counts = new Map<string, { id: string; name: string; count: number }>();

    notes.forEach(n => n.symptoms.forEach((s) => {
        const item = counts.get(s.id) ?? { id: s.id, name: s.name, count: 0 };
        item.count += 1;
        counts.set(s.id, item);
    }));

    return [...counts.values()]
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .map(({ id, name }) => ({ id, name }));
};

/** First day of a period that ends today (inclusive), "YYYY-MM-DD" */
export const getPeriodStartDay = (
    period: StatisticPeriod,
    series: DailyValue[],
    now: Date = new Date(),
): string => {
    if (period === "all") {
        return series[0]?.day ?? toDayKey(now);
    }

    return dayjs(now).subtract(PERIOD_DAYS[period] - 1, "day").format(DAY_FORMAT);
};

export const filterFromDay = (series: DailyValue[], startDay: string): DailyValue[] => {
    return series.filter(i => i.day >= startDay);
};

const average = (values: number[]): number | null => {
    if (values.length === 0) return null;
    return values.reduce((a, b) => a + b, 0) / values.length;
};

/**
 * Compares the average of the last `windowDays` days (today included)
 * with the `windowDays` days before them. Less pain is "better".
 */
export const calcTrend = (
    series: DailyValue[],
    windowDays: number,
    now: Date = new Date(),
): Trend => {
    const today = dayjs(now);
    const currentStart = today.subtract(windowDays - 1, "day").format(DAY_FORMAT);
    const previousStart = today.subtract(windowDays * 2 - 1, "day").format(DAY_FORMAT);
    const end = today.format(DAY_FORMAT);

    const current = average(series
        .filter(i => i.day >= currentStart && i.day <= end)
        .map(i => i.value));
    const previous = average(series
        .filter(i => i.day >= previousStart && i.day < currentStart)
        .map(i => i.value));

    if (current === null || previous === null) {
        return { current, previous, delta: null, direction: "noData" };
    }

    const delta = current - previous;
    let direction: Trend["direction"] = "stable";
    if (delta <= -TREND_THRESHOLD) direction = "better";
    else if (delta >= TREND_THRESHOLD) direction = "worse";

    return { current, previous, delta, direction };
};

/** The strongest Kp of each local day, from the 3-hour GFZ values */
export const aggregateDailyMax = (datetime: string[], values: number[]): DailyValue[] => {
    const result = new Map<string, number>();

    datetime.forEach((t, i) => {
        const v = values[i];
        const d = dayjs(t);
        // GFZ marks missing values with -1
        if (v === undefined || v === null || v < 0 || !d.isValid()) return;

        const key = d.format(DAY_FORMAT);
        result.set(key, Math.max(result.get(key) ?? 0, v));
    });

    return toSortedSeries(result);
};

/** Daily max Kp from which a day is a storm day: "5−" (4.67) already counts as G1 */
export const STORM_DAY_KP = 4.6;
/** Days after a storm day that are checked: the day itself, the next one and the one after */
export const STORM_LAGS = [0, 1, 2] as const;
/** Fewer storm or calm days than this give no comparison */
export const MIN_IMPACT_DAYS = 3;

/**
 * Average pain on storm days, 1 and 2 days after them, and on calm days.
 * Only days with notes and with a known Kp count; a day can be in several lag groups
 * (a storm day right after another one). `kp` is the daily max Kp.
 */
export const calcStormImpact = (series: DailyValue[], kp: DailyValue[]): StormImpact => {
    const kpByDay = new Map(kp.map(i => [i.day, i.value]));
    const isStormDay = (day: string) => (kpByDay.get(day) ?? 0) >= STORM_DAY_KP;

    const lagValues: number[][] = STORM_LAGS.map(() => []);
    const calmValues: number[] = [];

    series.forEach(({ day, value }) => {
        // no Kp for the day: it can be neither a storm nor a calm day
        if (!kpByDay.has(day)) return;

        let afterStorm = false;
        STORM_LAGS.forEach((lag) => {
            if (isStormDay(dayjs(day).subtract(lag, "day").format(DAY_FORMAT))) {
                lagValues[lag].push(value);
                afterStorm = true;
            }
        });

        if (!afterStorm) calmValues.push(value);
    });

    const calmAverage = average(calmValues);
    const toGroup = (values: number[]): ImpactGroup => {
        const avg = average(values);
        return {
            average: avg,
            days: values.length,
            delta: avg !== null && calmAverage !== null ? avg - calmAverage : null,
        };
    };

    return {
        lags: lagValues.map(toGroup),
        calm: toGroup(calmValues),
        stormDays: kp.filter(i => i.value >= STORM_DAY_KP).length,
        enoughData: lagValues[0].length >= MIN_IMPACT_DAYS && calmValues.length >= MIN_IMPACT_DAYS,
    };
};
