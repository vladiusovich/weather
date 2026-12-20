import dayjs from "dayjs";
import { buildDailyPain, getNoteScore, PainNote } from "../dailyPain";
import { DailyValue } from "@domain/time/dailySeries";

// Local noon of a given day, so a note never crosses a day boundary in any timezone
const at = (day: string, hour = 12) => dayjs(day).hour(hour).toISOString();

const headache = (strengthOfPain: number) => ({ id: "h", name: "Headache", strengthOfPain });
const backPain = (strengthOfPain: number) => ({ id: "b", name: "Back pain", strengthOfPain });

const note = (id: string, date: string, symptoms: PainNote["symptoms"] = []): PainNote => ({
    id, date, symptoms,
});

const series = (values: Record<string, number>): DailyValue[] =>
    Object.entries(values).map(([day, value]) => ({ day, value }));

describe("getNoteScore", () => {
    it("is the average pain of the note symptoms", () => {
        expect(getNoteScore(note("1", at("2026-03-01"), [headache(6), backPain(2)]))).toBe(4);
    });

    it("is 0 for a 'feeling good' note", () => {
        expect(getNoteScore(note("1", at("2026-03-01")))).toBe(0);
    });
});

describe("buildDailyPain", () => {
    it("counts 'feeling good' notes as 0 instead of dropping them", () => {
        const result = buildDailyPain([
            note("1", at("2026-03-01"), [headache(8)]),
            note("2", at("2026-03-02")),
        ]);

        expect(result).toEqual(series({ "2026-03-01": 8, "2026-03-02": 0 }));
    });

    it("averages several notes of one day and sorts days", () => {
        const result = buildDailyPain([
            note("3", at("2026-03-05"), [headache(2)]),
            note("1", at("2026-03-01", 9), [headache(6)]),
            note("2", at("2026-03-01", 20)),
        ]);

        expect(result).toEqual(series({ "2026-03-01": 3, "2026-03-05": 2 }));
    });

    it("skips notes with an invalid date", () => {
        expect(buildDailyPain([note("1", "not a date", [headache(5)])])).toEqual([]);
    });
});
