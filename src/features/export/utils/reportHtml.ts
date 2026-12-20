import dayjs from "dayjs";
import { toDayKey } from "@domain/time/localDay";
import { getPainLevel } from "@utils/painLevel";
import { DailyValue } from "@features/healthStatistic/types/DiaryHealthStatisticItem";
import { DiaryReport } from "./report";
import { ReportTranslator } from "./translator";

const K = "screens.export.report";

const PAIN_COLORS = {
    none: "#2e9e5b",
    low: "#2e9e5b",
    medium: "#d49b00",
    high: "#d9363e",
} as const;

export const escapeHtml = (value: string): string => value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatDay = (day: string) => dayjs(day).format("DD.MM.YYYY");
const formatPain = (value: number | null) => (value === null ? "—" : value.toFixed(1));

const painColor = (value: number) => PAIN_COLORS[getPainLevel(Math.round(value))];

const CHART = { width: 720, height: 200, left: 28, right: 12, top: 10, bottom: 24, maxPain: 10 };

/** Daily average pain as an inline SVG: printing engines render it without scripts or fonts */
export const buildPainChartSvg = (daily: DailyValue[], fromDay: string, toDay: string): string => {
    const { width, height, left, right, top, bottom, maxPain } = CHART;
    const plotW = width - left - right;
    const plotH = height - top - bottom;

    const start = dayjs(fromDay);
    const totalDays = Math.max(dayjs(toDay).diff(start, "day"), 1);
    const x = (day: string) => left + (dayjs(day).diff(start, "day") / totalDays) * plotW;
    const y = (value: number) => top + plotH - (Math.min(value, maxPain) / maxPain) * plotH;

    const grid = [0, 5, 10].map((v) => `
        <line x1="${left}" x2="${width - right}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e3e3" />
        <text x="${left - 6}" y="${y(v) + 3}" font-size="9" text-anchor="end" fill="#888">${v}</text>`).join("");

    const middleDay = toDayKey(start.add(Math.round(totalDays / 2), "day"));
    const xLabels = [
        { day: fromDay, anchor: "start" },
        { day: middleDay, anchor: "middle" },
        { day: toDay, anchor: "end" },
    ].map(({ day, anchor }) => `
        <text x="${x(day)}" y="${height - 6}" font-size="9" text-anchor="${anchor}" fill="#888">${formatDay(day)}</text>`).join("");

    const point = (d: DailyValue) => ({ cx: x(d.day).toFixed(1), cy: y(d.value).toFixed(1) });

    const points = daily.map((d) => `${point(d).cx},${point(d).cy}`).join(" ");
    const line = daily.length > 1
        ? `<polyline fill="none" stroke="#7a7a7a" stroke-width="1.2" points="${points}" />`
        : "";
    const dots = daily
        .map((d) => `<circle cx="${point(d).cx}" cy="${point(d).cy}" r="2.6" fill="${painColor(d.value)}" />`)
        .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%">${grid}${xLabels}${line}${dots}</svg>`;
};

/** A printable report for a doctor: summary, chart, per-symptom table and every note */
export const buildReportHtml = (report: DiaryReport, tr: ReportTranslator, generatedAt: Date = new Date()): string => {
    const { t } = tr;
    const name = (s: { name: string }) => escapeHtml(tr.symptomName(s));

    const summary = [
        [t(`${K}.notes`), String(report.notes.length)],
        [t(`${K}.daysWithNotes`), String(report.daysWithNotes)],
        [t(`${K}.goodDays`), String(report.goodDays)],
        [t(`${K}.averagePain`), formatPain(report.averagePain)],
        [t(`${K}.maxPain`), report.notes.length > 0 ? String(report.maxPain) : "—"],
    ].map(([label, value]) => `
        <div class="stat"><div class="stat-value">${value}</div><div class="stat-label">${escapeHtml(label)}</div></div>`).join("");

    const symptomRows = report.symptoms.map((s) => `
        <tr>
            <td>${name(s)}</td>
            <td class="num">${s.days}</td>
            <td class="num">${report.daysWithNotes > 0 ? Math.round((s.days / report.daysWithNotes) * 100) : 0}%</td>
            <td class="num"><span class="pain" style="color:${painColor(s.averagePain)}">${formatPain(s.averagePain)}</span></td>
            <td class="num">${s.maxPain}</td>
            <td class="num">${formatDay(s.lastDay)}</td>
        </tr>`).join("");

    const noteRows = report.notes.map((n) => {
        const d = dayjs(n.date);
        const symptoms = n.symptoms.length === 0
            ? `<span class="good">${escapeHtml(t(`${K}.feelingGood`))}</span>`
            : [...n.symptoms]
                .sort((a, b) => b.strengthOfPain - a.strengthOfPain)
                .map((s) => `${name(s)} — <b style="color:${painColor(s.strengthOfPain)}">${s.strengthOfPain}</b>`)
                .join("<br/>");

        return `
        <tr>
            <td class="nowrap">${d.format("DD.MM.YYYY")}<br/><span class="muted">${d.format("HH:mm")}</span></td>
            <td>${symptoms}</td>
            <td>${escapeHtml(n.comment ?? "")}</td>
        </tr>`;
    }).join("");

    const body = report.notes.length === 0
        ? `<p class="muted">${escapeHtml(t(`${K}.empty`))}</p>`
        : `
        <div class="stats">${summary}</div>

        <h2>${escapeHtml(t(`${K}.chartTitle`))}</h2>
        <p class="muted">${escapeHtml(t(`${K}.chartHint`))}</p>
        ${buildPainChartSvg(report.daily, report.fromDay, report.toDay)}

        ${report.symptoms.length > 0 ? `
        <h2>${escapeHtml(t(`${K}.symptomsTitle`))}</h2>
        <table>
            <thead><tr>
                <th>${escapeHtml(t(`${K}.symptom`))}</th>
                <th class="num">${escapeHtml(t(`${K}.days`))}</th>
                <th class="num">${escapeHtml(t(`${K}.share`))}</th>
                <th class="num">${escapeHtml(t(`${K}.average`))}</th>
                <th class="num">${escapeHtml(t(`${K}.max`))}</th>
                <th class="num">${escapeHtml(t(`${K}.last`))}</th>
            </tr></thead>
            <tbody>${symptomRows}</tbody>
        </table>` : ""}

        <h2>${escapeHtml(t(`${K}.notesTitle`))}</h2>
        <table>
            <thead><tr>
                <th>${escapeHtml(t(`${K}.date`))}</th>
                <th>${escapeHtml(t(`${K}.symptoms`))}</th>
                <th>${escapeHtml(t(`${K}.comment`))}</th>
            </tr></thead>
            <tbody>${noteRows}</tbody>
        </table>`;

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(t(`${K}.title`))}</title>
<style>
    @page { size: A4; margin: 16mm 14mm; }
    * { box-sizing: border-box; }
    body {
        font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        color: #1d1d1f; font-size: 11px; line-height: 1.4; margin: 0;
    }
    h1 { font-size: 20px; margin: 0 0 4px; }
    h2 { font-size: 14px; margin: 22px 0 6px; }
    .muted { color: #777; }
    .header { border-bottom: 2px solid #1d1d1f; padding-bottom: 8px; margin-bottom: 14px; }
    .stats { display: flex; gap: 8px; }
    .stat { flex: 1; border: 1px solid #ddd; border-radius: 6px; padding: 8px; }
    .stat-value { font-size: 18px; font-weight: 600; }
    .stat-label { color: #666; font-size: 10px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; vertical-align: top; padding: 5px 6px; border-bottom: 1px solid #e5e5e5; }
    th { font-size: 10px; color: #666; font-weight: 600; border-bottom: 1px solid #bbb; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
    .num { text-align: right; white-space: nowrap; }
    .nowrap { white-space: nowrap; }
    .pain { font-weight: 600; }
    .good { color: ${PAIN_COLORS.none}; }
    svg { display: block; margin-top: 4px; }
</style>
</head>
<body>
    <div class="header">
        <h1>${escapeHtml(t(`${K}.title`))}</h1>
        <div>${escapeHtml(t(`${K}.period`, { from: formatDay(report.fromDay), to: formatDay(report.toDay) }))}</div>
        <div class="muted">${escapeHtml(t(`${K}.generated`, { date: dayjs(generatedAt).format("DD.MM.YYYY HH:mm") }))}
            · ${escapeHtml(t(`${K}.scale`))}</div>
    </div>
    ${body}
</body>
</html>`;
};
