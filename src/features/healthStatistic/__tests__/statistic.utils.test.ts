import dayjs from "dayjs";
import {
    aggregateDailyMax,
    buildOverallSeries,
    buildSymptomSeries,
    calcStormImpact,
    calcTrend,
    filterFromDay,
    getNoteScore,
    getPeriodStartDay,
    listSymptoms,
} from "../utils/statistic.utils";
import { toDayKey } from "@domain/time/localDay";
import { DiaryHealthItem } from "../types/DiaryHealthItem";
import { DailyValue } from "../types/DiaryHealthStatisticItem";

// Local noon of a given day, so a note never crosses a day boundary in any timezone
const at = (day: string, hour = 12) => dayjs(day).hour(hour).toISOString();

const headache = (strengthOfPain: number) => ({ id: "h", name: "Headache", strengthOfPain });
const backPain = (strengthOfPain: number) => ({ id: "b", name: "Back pain", strengthOfPain });

const note = (id: string, date: string, symptoms: DiaryHealthItem["symptoms"] = []): DiaryHealthItem => ({
    id, date, symptoms,
});

const series = (values: Record<string, number>): DailyValue[] =>
    Object.entries(values).map(([day, value]) => ({ day, value }));

const NOW = dayjs("2026-03-31").hour(18).toDate();

describe("getNoteScore", () => {
    it("is the average pain of the note symptoms", () => {
        expect(getNoteScore(note("1", at("2026-03-01"), [headache(6), backPain(2)]))).toBe(4);
    });

    it("is 0 for a 'feeling good' note", () => {
        expect(getNoteScore(note("1", at("2026-03-01")))).toBe(0);
    });
});

describe("buildOverallSeries", () => {
    it("counts 'feeling good' notes as 0 instead of dropping them", () => {
        const result = buildOverallSeries([
            note("1", at("2026-03-01"), [headache(8)]),
            note("2", at("2026-03-02")),
        ]);

        expect(result).toEqual(series({ "2026-03-01": 8, "2026-03-02": 0 }));
    });

    it("averages several notes of one day and sorts days", () => {
        const result = buildOverallSeries([
            note("3", at("2026-03-05"), [headache(2)]),
            note("1", at("2026-03-01", 9), [headache(6)]),
            note("2", at("2026-03-01", 20)),
        ]);

        expect(result).toEqual(series({ "2026-03-01": 3, "2026-03-05": 2 }));
    });

    it("skips notes with an invalid date", () => {
        expect(buildOverallSeries([note("1", "not a date", [headache(5)])])).toEqual([]);
    });
});

describe("buildSymptomSeries", () => {
    const notes = [
        note("1", at("2026-03-01", 9), [headache(3), backPain(5)]),
        note("2", at("2026-03-01", 20), [headache(7)]),
        note("3", at("2026-03-02"), [backPain(4)]),
        note("4", at("2026-03-03")),
    ];

    it("takes the strongest value of the day", () => {
        expect(buildSymptomSeries(notes, "h")[0]).toEqual({ day: "2026-03-01", value: 7 });
    });

    it("counts a day with notes but without the symptom as 0", () => {
        expect(buildSymptomSeries(notes, "h")).toEqual(series({
            "2026-03-01": 7,
            "2026-03-02": 0,
            "2026-03-03": 0,
        }));
    });
});

describe("listSymptoms", () => {
    it("lists unique symptoms, the most frequent first", () => {
        const result = listSymptoms([
            note("1", at("2026-03-01"), [headache(3), backPain(5)]),
            note("2", at("2026-03-02"), [backPain(4)]),
            note("3", at("2026-03-03")),
        ]);

        expect(result).toEqual([
            { id: "b", name: "Back pain" },
            { id: "h", name: "Headache" },
        ]);
    });
});

describe("periods", () => {
    const data = series({ "2026-01-10": 5, "2026-03-20": 4, "2026-03-28": 2 });

    it("a week ends today and has 7 days", () => {
        expect(getPeriodStartDay("week", data, NOW)).toBe("2026-03-25");
    });

    it("a month has 30 days", () => {
        expect(getPeriodStartDay("month", data, NOW)).toBe("2026-03-02");
    });

    it("'all' starts at the first note, or today without notes", () => {
        expect(getPeriodStartDay("all", data, NOW)).toBe("2026-01-10");
        expect(getPeriodStartDay("all", [], NOW)).toBe(toDayKey(NOW));
    });

    it("filterFromDay keeps the start day", () => {
        expect(filterFromDay(data, "2026-03-20")).toEqual(series({ "2026-03-20": 4, "2026-03-28": 2 }));
    });
});

describe("calcTrend", () => {
    it("less pain than in the previous window is 'better'", () => {
        const trend = calcTrend(series({ "2026-03-20": 6, "2026-03-28": 2 }), 7, NOW);

        expect(trend).toEqual({ current: 2, previous: 6, delta: -4, direction: "better" });
    });

    it("more pain is 'worse'", () => {
        expect(calcTrend(series({ "2026-03-20": 1, "2026-03-30": 5 }), 7, NOW).direction).toBe("worse");
    });

    it("a change below the threshold is 'stable'", () => {
        expect(calcTrend(series({ "2026-03-20": 3, "2026-03-30": 3.2 }), 7, NOW).direction).toBe("stable");
    });

    it("needs notes in both windows", () => {
        const trend = calcTrend(series({ "2026-03-30": 3 }), 7, NOW);

        expect(trend).toEqual({ current: 3, previous: null, delta: null, direction: "noData" });
    });

    it("includes today and ignores days older than two windows", () => {
        const trend = calcTrend(series({
            "2026-03-01": 10, // too old for a 7-day trend
            "2026-03-18": 4, // first day of the previous window
            "2026-03-31": 4, // today
        }), 7, NOW);

        expect(trend).toEqual({ current: 4, previous: 4, delta: 0, direction: "stable" });
    });

    it("counts 'feeling good' days, so recovery shows as 'better'", () => {
        const notes = [
            note("1", at("2026-03-20"), [headache(6)]),
            note("2", at("2026-03-29")),
            note("3", at("2026-03-30")),
        ];

        expect(calcTrend(buildOverallSeries(notes), 7, NOW).direction).toBe("better");
    });
});

describe("aggregateDailyMax", () => {
    it("takes the max Kp per local day and skips missing values", () => {
        const t1 = at("2026-03-01", 3);
        const t2 = at("2026-03-01", 15);
        const t3 = at("2026-03-02", 12);

        expect(aggregateDailyMax([t1, t2, t3], [2.3, 4.7, -1])).toEqual(series({ "2026-03-01": 4.7 }));
    });
});

describe("calcStormImpact", () => {
    // Kp for 10 days: storms on the 3rd and the 7th
    const kp = series({
        "2026-03-01": 2, "2026-03-02": 3, "2026-03-03": 4.67, "2026-03-04": 3, "2026-03-05": 2,
        "2026-03-06": 1, "2026-03-07": 6, "2026-03-08": 2, "2026-03-09": 2, "2026-03-10": 1,
    });

    it("splits days into storm, 1 and 2 days after, and calm", () => {
        const pain = series({
            "2026-03-01": 1, "2026-03-02": 2, // calm
            "2026-03-03": 6, "2026-03-07": 8, // storm days
            "2026-03-04": 4, "2026-03-08": 6, // a day after
            "2026-03-05": 3, // 2 days after
            "2026-03-10": 3, // calm
        });

        const impact = calcStormImpact(pain, kp);

        expect(impact.lags.map(g => [g.average, g.days])).toEqual([[7, 2], [5, 2], [3, 1]]);
        expect(impact.calm).toEqual({ average: 2, days: 3, delta: 0 });
        expect(impact.lags[0].delta).toBe(5);
        expect(impact.stormDays).toBe(2);
        expect(impact.enoughData).toBe(false); // only 2 storm days with notes
    });

    it("skips days without Kp and reports enough data once there are 3 + 3 days", () => {
        const moreKp = [...kp, ...series({ "2026-03-11": 5, "2026-03-15": 1, "2026-03-16": 1 })];
        const pain = series({
            "2026-03-01": 1, "2026-03-02": 1, "2026-03-15": 1, // calm
            "2026-03-03": 5, "2026-03-07": 5, "2026-03-11": 5, // storm days
            "2026-03-20": 9, // no Kp: ignored
        });

        const impact = calcStormImpact(pain, moreKp);

        expect(impact.lags[0]).toEqual({ average: 5, days: 3, delta: 4 });
        expect(impact.calm.days).toBe(3);
        expect(impact.enoughData).toBe(true);
    });

    it("returns empty groups without data", () => {
        const impact = calcStormImpact([], []);

        expect(impact.lags.every(g => g.average === null && g.days === 0)).toBe(true);
        expect(impact.enoughData).toBe(false);
    });
});
