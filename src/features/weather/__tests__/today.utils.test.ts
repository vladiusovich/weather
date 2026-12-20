import { findToday } from "../utils/today.utils";

const daily = [{ time: "2026-12-20" }, { time: "2026-12-21" }, { time: "2026-12-22" }];

describe("findToday", () => {
    it("finds the local day until its last minute", () => {
        expect(findToday(daily, new Date(2026, 11, 20, 23, 59))?.time).toBe("2026-12-20");
    });

    it("moves to the next day right after local midnight, without a new load", () => {
        expect(findToday(daily, new Date(2026, 11, 21, 0, 0))?.time).toBe("2026-12-21");
    });

    it("falls back to the first day when today is not in the forecast", () => {
        expect(findToday(daily, new Date(2026, 11, 19, 12))?.time).toBe("2026-12-20");
    });

    it("gives nothing without a forecast", () => {
        expect(findToday([], new Date())).toBeUndefined();
    });
});
