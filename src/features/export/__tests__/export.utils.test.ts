import { buildDiaryReport, buildExportFileName, getExportStartDay } from "../utils/report";
import { buildDiaryCsv, escapeCsvValue } from "../utils/csv";
import { buildPainChartSvg, buildReportHtml, escapeHtml } from "../utils/reportHtml";
import { ReportTranslator } from "../utils/translator";

const now = new Date(2026, 10, 29, 18, 0); // 29 Nov 2026, local time
const at = (day: number, hour = 9, month = 10) => new Date(2026, month, day, hour, 0).toISOString();

const headache = (strengthOfPain: number) => ({ id: "h", name: "Headache", strengthOfPain });
const knee = (strengthOfPain: number) => ({ id: "k", name: "Knee, left", strengthOfPain });

const notes = [
    { id: "1", date: at(27), comment: "after \"run\"", symptoms: [headache(6), knee(2)] },
    { id: "2", date: at(27, 20), comment: null, symptoms: [headache(2)] },
    { id: "3", date: at(28), comment: "", symptoms: [] },
    { id: "4", date: at(29), comment: "<b>ok</b>", symptoms: [headache(8)] },
    // outside the 30-day window
    { id: "old", date: at(1, 9, 8), comment: "", symptoms: [knee(9)] },
] as any[];

const tr: ReportTranslator = {
    t: (key, options) => (options ? `${key}:${JSON.stringify(options)}` : key),
    symptomName: (s) => (s.name === "Headache" ? "Головная боль" : s.name),
};

describe("buildDiaryReport", () => {
    it("keeps only the period's notes, oldest first", () => {
        const report = buildDiaryReport(notes, "month", now);

        expect(report.fromDay).toBe("2026-10-31");
        expect(report.toDay).toBe("2026-11-29");
        expect(report.notes.map((n) => n.id)).toEqual(["1", "2", "3", "4"]);
    });

    it("summarizes days, good days and pain", () => {
        const report = buildDiaryReport(notes, "month", now);

        expect(report.daysWithNotes).toBe(3);
        expect(report.goodDays).toBe(1);
        expect(report.maxPain).toBe(8);
        // day averages: 27th (4 + 2) / 2 = 3, 28th 0, 29th 8
        expect(report.averagePain).toBeCloseTo(11 / 3);
    });

    it("summarizes symptoms, the most frequent first", () => {
        const [first, second] = buildDiaryReport(notes, "month", now).symptoms;

        expect(first).toMatchObject({ id: "h", days: 2, maxPain: 8, lastDay: "2026-11-29" });
        expect(first.averagePain).toBeCloseTo(16 / 3);
        expect(second).toMatchObject({ id: "k", days: 1, averagePain: 2 });
    });

    it("'all' starts at the first note", () => {
        expect(getExportStartDay("all", notes, now)).toBe("2026-09-01");
        expect(getExportStartDay("all", [], now)).toBe("2026-11-29");
    });

    it("handles a period without notes", () => {
        const report = buildDiaryReport([], "month", now);

        expect(report.averagePain).toBeNull();
        expect(report.symptoms).toEqual([]);
        expect(buildExportFileName(report, "csv")).toBe("diary_2026-10-31_2026-11-29.csv");
    });
});

describe("buildDiaryCsv", () => {
    it("writes one row per symptom and a row for a 'feeling good' note", () => {
        const csv = buildDiaryCsv(buildDiaryReport(notes, "month", now).notes, tr, ";");
        const lines = csv.replace(/^﻿/, "").trim().split("\r\n");

        expect(csv.startsWith("﻿")).toBe(true);
        expect(lines).toHaveLength(1 + 2 + 1 + 1 + 1);
        expect(lines[1]).toBe("2026-11-27;09:00;Головная боль;6;\"after \"\"run\"\"\"");
        // ";" is the delimiter here, so the comma in the name needs no quotes
        expect(lines[2]).toBe("2026-11-27;09:00;Knee, left;2;\"after \"\"run\"\"\"");
        expect(lines[4]).toBe("2026-11-28;09:00;screens.export.report.feelingGood;0;");
    });

    it("quotes values with the delimiter or line breaks", () => {
        expect(escapeCsvValue("a,b", ",")).toBe("\"a,b\"");
        expect(escapeCsvValue("a\nb", ";")).toBe("\"a\nb\"");
        expect(escapeCsvValue(5, ",")).toBe("5");
    });
});

describe("buildReportHtml", () => {
    it("escapes user text and translates symptom names", () => {
        const html = buildReportHtml(buildDiaryReport(notes, "month", now), tr, now);

        expect(html).toContain("&lt;b&gt;ok&lt;/b&gt;");
        expect(html).not.toContain("<b>ok</b>");
        expect(html).toContain("Головная боль");
        expect(html).toContain("<svg");
    });

    it("shows a message instead of tables when the period is empty", () => {
        const html = buildReportHtml(buildDiaryReport([], "month", now), tr, now);

        expect(html).toContain("screens.export.report.empty");
        expect(html).not.toContain("<table");
    });

    it("escapes html", () => {
        expect(escapeHtml("<a href=\"x\">'&'</a>")).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
    });
});

describe("edge cases", () => {
    it("longer periods count back from today, today included", () => {
        expect(getExportStartDay("quarter", [], now)).toBe("2026-09-01");
        expect(getExportStartDay("halfYear", [], now)).toBe("2026-06-03");
    });

    it("includes a note at the very start of the first day and excludes one just before it", () => {
        const edge = [
            { id: "in", date: new Date(2026, 9, 31, 0, 0).toISOString(), comment: "", symptoms: [] },
            { id: "out", date: new Date(2026, 9, 30, 23, 59).toISOString(), comment: "", symptoms: [] },
            { id: "late", date: new Date(2026, 10, 29, 23, 59).toISOString(), comment: "", symptoms: [] },
        ] as any[];

        expect(buildDiaryReport(edge, "month", now).notes.map((n) => n.id)).toEqual(["in", "late"]);
    });

    it("quotes a multi-line comment so it stays in one cell", () => {
        const csv = buildDiaryCsv([
            { id: "1", date: at(29), comment: "line 1\r\nline 2", symptoms: [] },
        ] as any[], tr, ",");

        expect(csv).toContain(",\"line 1\r\nline 2\"\r\n");
    });

    it("draws dots without a line for a single day", () => {
        const single = [{ id: "1", date: at(29), comment: "", symptoms: [headache(5)] }] as any[];
        const report = buildDiaryReport(single, "all", now);

        expect(report.fromDay).toBe(report.toDay);
        const svg = buildPainChartSvg(report.daily, report.fromDay, report.toDay);
        expect(svg).toContain("<circle");
        expect(svg).not.toContain("<polyline");
        expect(svg).not.toContain("NaN");
    });

    it("escapes custom symptom names in the report", () => {
        const custom = [{
            id: "1", date: at(29), comment: "", symptoms: [{ id: "x", name: "<script>", strengthOfPain: 3 }],
        }] as any[];

        const html = buildReportHtml(buildDiaryReport(custom, "month", now), tr, now);

        expect(html).toContain("&lt;script&gt;");
        expect(html).not.toContain("<script>");
    });
});
