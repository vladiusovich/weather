import dayjs from "dayjs";
import { dayKeyToDate, getDayBounds, getLastDaysStart, toDayKey } from "../localDay";

// jest.global-setup.js pins the timezone to UTC+4
describe("toDayKey", () => {
    it("uses the local day, not the UTC one", () => {
        expect(toDayKey("2026-12-03T19:59:00.000Z")).toBe("2026-12-03");
        expect(toDayKey("2026-12-03T20:00:00.000Z")).toBe("2026-12-04");
    });

    it("gives keys that sort by time as strings", () => {
        const keys = [new Date(2027, 0, 1), new Date(2026, 8, 30), new Date(2026, 9, 1)].map(toDayKey);

        expect([...keys].sort()).toEqual(["2026-09-30", "2026-10-01", "2027-01-01"]);
    });
});

describe("dayKeyToDate", () => {
    it("gives the local noon of the day", () => {
        expect(dayKeyToDate("2026-12-04")).toEqual(new Date(2026, 11, 4, 12, 0));
    });

    it("is reversed by toDayKey", () => {
        expect(toDayKey(dayKeyToDate("2026-02-28"))).toBe("2026-02-28");
    });
});

describe("getLastDaysStart", () => {
    const now = new Date(2026, 2, 3, 0, 30);

    it("counts today as one of the days", () => {
        expect(getLastDaysStart(1, now)).toBe("2026-03-03");
        expect(getLastDaysStart(7, now)).toBe("2026-02-25");
    });

    it("accepts a dayjs object and leaves it unchanged", () => {
        const day = dayjs(now);

        expect(getLastDaysStart(30, day)).toBe("2026-02-02");
        expect(day.toDate()).toEqual(now);
    });
});

describe("getDayBounds", () => {
    it("runs from local midnight to the next one", () => {
        const bounds = { start: new Date(2026, 11, 31).getTime(), end: new Date(2027, 0, 1).getTime() };

        expect(getDayBounds(new Date(2026, 11, 31, 23, 59))).toEqual(bounds);
        expect(getDayBounds(new Date(2026, 11, 31))).toEqual(bounds);
    });
});
