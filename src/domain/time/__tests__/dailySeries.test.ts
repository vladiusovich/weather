import { toDailySeries } from "../dailySeries";

describe("toDailySeries", () => {
    it("sorts by day, across months and years too", () => {
        const byDay = new Map([["2027-01-01", 3], ["2026-09-30", 1], ["2026-10-01", 2]]);

        expect(toDailySeries(byDay)).toEqual([
            { day: "2026-09-30", value: 1 },
            { day: "2026-10-01", value: 2 },
            { day: "2027-01-01", value: 3 },
        ]);
    });

    it("gives an empty series without days", () => {
        expect(toDailySeries(new Map())).toEqual([]);
    });
});
