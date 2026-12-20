import { toHourlyTimes, toPlaceDay, toUtcTime } from "../openMeteoTime";

const HOUR = 3600;
const epoch = (iso: string) => Date.parse(iso) / 1000;

describe("toUtcTime", () => {
    it("gives UTC without a suffix", () => {
        expect(toUtcTime(epoch("2026-12-02T20:05:37Z"))).toBe("2026-12-02T20:05");
    });
});

describe("toHourlyTimes", () => {
    // the labels are from real answers: the same values came for 18:00 with timezone=GMT
    it.each([
        ["Berlin, UTC+1", 1, "2026-12-18T18:00:00Z"],
        ["Los Angeles, UTC−8", -8, "2026-12-18T18:00:00Z"],
        ["Delhi, UTC+5:30", 5.5, "2026-12-18T17:30:00Z"],
        ["Kathmandu, UTC+5:45", 5.75, "2026-12-18T17:15:00Z"],
        ["St. John's, UTC−3:30", -3.5, "2026-12-18T18:30:00Z"],
    ])("gives the UTC hour the value is for: %s", (_, offsetHours, label) => {
        expect(toHourlyTimes([epoch(label), epoch(label) + HOUR], offsetHours * HOUR))
            .toEqual(["2026-12-18T18:00", "2026-12-18T19:00"]);
    });
});

describe("toPlaceDay", () => {
    it.each([
        ["UTC", 0, "2026-12-21T00:00:00Z"],
        ["east of Greenwich the day starts on the previous UTC day", 11, "2026-12-20T13:00:00Z"],
        ["west of Greenwich it starts later", -8, "2026-12-21T08:00:00Z"],
        ["half-hour offset", 5.5, "2026-12-20T18:30:00Z"],
    ])("%s", (_, offsetHours, midnight) => {
        expect(toPlaceDay(epoch(midnight), offsetHours * HOUR)).toBe("2026-12-21");
    });
});
