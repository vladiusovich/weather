import dayjs from "dayjs";
import { DiaryHistoryItem } from "@domain/diary/types";
import { getLastDaysStart, toDayKey } from "@domain/time/localDay";
import { buildOverallSeries } from "@features/healthStatistic/utils/statistic.utils";
import { DailyValue } from "@features/healthStatistic/types/DiaryHealthStatisticItem";

export type ExportPeriod = "month" | "quarter" | "halfYear" | "all";
export type ExportFormat = "pdf" | "csv";

export const EXPORT_PERIODS: ExportPeriod[] = ["month", "quarter", "halfYear", "all"];

const PERIOD_DAYS: Record<Exclude<ExportPeriod, "all">, number> = {
    month: 30,
    quarter: 90,
    halfYear: 180,
};

export interface SymptomSummary {
    id: string;
    name: string;
    /** Distinct days the symptom was noted */
    days: number;
    /** Average pain over the notes that mention it */
    averagePain: number;
    maxPain: number;
    /** Last day it was noted, "YYYY-MM-DD" */
    lastDay: string;
}

export interface DiaryReport {
    /** First and last day of the report, "YYYY-MM-DD" */
    fromDay: string;
    toDay: string;
    /** Notes of the period, oldest first */
    notes: DiaryHistoryItem[];
    /** Average pain per day, "feeling good" notes count as 0 */
    daily: DailyValue[];
    daysWithNotes: number;
    /** Days whose notes have no symptoms at all */
    goodDays: number;
    /** Average of the daily values, null when there are no notes */
    averagePain: number | null;
    maxPain: number;
    /** The most frequent first */
    symptoms: SymptomSummary[];
}

/** First day of a period that ends today (inclusive) */
export const getExportStartDay = (
    period: ExportPeriod,
    notes: DiaryHistoryItem[],
    now: Date = new Date(),
): string => {
    if (period === "all") {
        const first = notes.reduce<string | null>((min, n) => {
            const day = toDayKey(n.date);
            return min === null || day < min ? day : min;
        }, null);
        return first ?? toDayKey(now);
    }

    return getLastDaysStart(PERIOD_DAYS[period], now);
};

export const filterNotesByDays = (notes: DiaryHistoryItem[], fromDay: string, toDay: string) => {
    return notes
        .filter((n) => {
            const day = toDayKey(n.date);
            return day >= fromDay && day <= toDay;
        })
        .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());
};

const summarizeSymptoms = (notes: DiaryHistoryItem[]): SymptomSummary[] => {
    const byId = new Map<string, {
        id: string; name: string; days: Set<string>; sum: number; count: number; max: number; lastDay: string;
    }>();

    notes.forEach((note) => {
        const day = toDayKey(note.date);

        note.symptoms.forEach((s) => {
            const item = byId.get(s.id) ?? {
                id: s.id, name: s.name, days: new Set<string>(), sum: 0, count: 0, max: 0, lastDay: day,
            };
            item.days.add(day);
            item.sum += s.strengthOfPain;
            item.count += 1;
            item.max = Math.max(item.max, s.strengthOfPain);
            if (day > item.lastDay) item.lastDay = day;
            byId.set(s.id, item);
        });
    });

    return [...byId.values()]
        .map((i) => ({
            id: i.id,
            name: i.name,
            days: i.days.size,
            averagePain: i.sum / i.count,
            maxPain: i.max,
            lastDay: i.lastDay,
        }))
        .sort((a, b) => b.days - a.days || b.averagePain - a.averagePain || a.name.localeCompare(b.name));
};

export const buildDiaryReport = (
    allNotes: DiaryHistoryItem[],
    period: ExportPeriod,
    now: Date = new Date(),
): DiaryReport => {
    const fromDay = getExportStartDay(period, allNotes, now);
    const toDay = toDayKey(now);
    const notes = filterNotesByDays(allNotes, fromDay, toDay);
    const daily = buildOverallSeries(notes);

    const symptomDays = new Set(notes.filter((n) => n.symptoms.length > 0).map((n) => toDayKey(n.date)));
    const goodDays = daily.filter((d) => !symptomDays.has(d.day)).length;

    const averagePain = daily.length > 0
        ? daily.reduce((acc, d) => acc + d.value, 0) / daily.length
        : null;
    const maxPain = notes.reduce(
        (max, n) => n.symptoms.reduce((m, s) => Math.max(m, s.strengthOfPain), max),
        0,
    );

    return {
        fromDay,
        toDay,
        notes,
        daily,
        daysWithNotes: daily.length,
        goodDays,
        averagePain,
        maxPain,
        symptoms: summarizeSymptoms(notes),
    };
};

/** "diary_2026-11-01_2026-11-29.pdf" */
export const buildExportFileName = (report: Pick<DiaryReport, "fromDay" | "toDay">, format: ExportFormat) => {
    return `diary_${report.fromDay}_${report.toDay}.${format}`;
};
