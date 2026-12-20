import dayjs from "dayjs";
import { DailyValue, toDailySeries } from "@domain/time/dailySeries";
import { toDayKey } from "@domain/time/localDay";
import { DiaryHistoryItem } from "./types";

/** A note as the pain calculations see it: the comment doesn't matter. Any `DiaryHistoryItem` fits */
export type PainNote = Omit<DiaryHistoryItem, "comment">;

/** Pain of one note: the average over its symptoms, 0 for a "feeling good" note */
export const getNoteScore = (note: PainNote): number => {
    if (note.symptoms.length === 0) return 0;

    const sum = note.symptoms.reduce((acc, s) => acc + s.strengthOfPain, 0);
    return sum / note.symptoms.length;
};

/** Notes by local day key; notes with an invalid date are skipped */
export const groupNotesByDay = (notes: PainNote[]): Map<string, PainNote[]> => {
    const byDay = new Map<string, PainNote[]>();

    notes.forEach((note) => {
        const d = dayjs(note.date);
        if (!d.isValid()) return;

        const key = toDayKey(d);
        const list = byDay.get(key) ?? [];
        list.push(note);
        byDay.set(key, list);
    });

    return byDay;
};

/** Average pain per day. Every note counts, "feeling good" notes count as 0 */
export const buildDailyPain = (notes: PainNote[]): DailyValue[] => {
    const result = new Map<string, number>();

    groupNotesByDay(notes).forEach((dayNotes, day) => {
        const sum = dayNotes.reduce((acc, n) => acc + getNoteScore(n), 0);
        result.set(day, sum / dayNotes.length);
    });

    return toDailySeries(result);
};
