import dayjs from "dayjs";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import { ReportTranslator } from "./translator";

/** Lets Excel detect UTF-8, otherwise Cyrillic comes out garbled */
const BOM = "﻿";

/** Quotes a value when it contains the delimiter, a quote or a line break */
export const escapeCsvValue = (value: string | number, delimiter: string): string => {
    const text = String(value);
    if (text.includes(delimiter) || /["\r\n]/.test(text)) {
        return `"${text.replace(/"/g, "\"\"")}"`;
    }
    return text;
};

/**
 * One row per symptom of a note, so the file can be filtered and pivoted by symptom.
 * A "feeling good" note becomes a single row with pain 0.
 */
export const buildDiaryCsv = (
    notes: DiaryHistoryItem[],
    tr: ReportTranslator,
    /** Excel uses ";" in locales with a decimal comma, "," otherwise */
    delimiter: string = ",",
): string => {
    const header = [
        tr.t("screens.export.csv.date"),
        tr.t("screens.export.csv.time"),
        tr.t("screens.export.csv.symptom"),
        tr.t("screens.export.csv.pain"),
        tr.t("screens.export.csv.comment"),
    ];

    const rows = notes.flatMap((note) => {
        const d = dayjs(note.date);
        const date = d.format("YYYY-MM-DD");
        const time = d.format("HH:mm");
        const comment = note.comment ?? "";

        if (note.symptoms.length === 0) {
            return [[date, time, tr.t("screens.export.report.feelingGood"), 0, comment]];
        }

        return note.symptoms.map((s) => [date, time, tr.symptomName(s), s.strengthOfPain, comment]);
    });

    const lines = [header, ...rows].map((row) => row.map((v) => escapeCsvValue(v, delimiter)).join(delimiter));

    return BOM + lines.join("\r\n") + "\r\n";
};
