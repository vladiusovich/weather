import dayjs from "dayjs";
import { DiaryHistoryItem } from "@domain/diary/types";
import { toDayKey } from "@domain/time/localDay";

export interface DiaryDaySection {
    /** Local day, "YYYY-MM-DD" */
    key: string;
    data: DiaryHistoryItem[];
}

/**
 * Splits notes into sections by local calendar day.
 * Expects `items` already sorted by date desc (as the service returns them) and keeps that order.
 */
export const groupByDay = (items: DiaryHistoryItem[]): DiaryDaySection[] => {
    const sections: DiaryDaySection[] = [];
    const byKey = new Map<string, DiaryDaySection>();

    items.forEach((item) => {
        const d = dayjs(item.date);
        const key = d.isValid() ? toDayKey(d) : "unknown";

        let section = byKey.get(key);
        if (!section) {
            section = { key, data: [] };
            byKey.set(key, section);
            sections.push(section);
        }
        section.data.push(item);
    });

    return sections;
};
