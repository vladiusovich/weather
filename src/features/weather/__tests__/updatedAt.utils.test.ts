import { formatUpdatedAt } from "../utils/updatedAt.utils";

// local time: the notice shows the user's clock
const at = (day: number, hour: number, minute: number) => new Date(2026, 11, day, hour, minute).getTime();

describe("formatUpdatedAt", () => {
    it("shows only the time for today's data", () => {
        expect(formatUpdatedAt(at(20, 14, 5), at(20, 23, 59))).toBe("14:05");
    });

    it("adds the date once the day has changed", () => {
        expect(formatUpdatedAt(at(20, 23, 50), at(21, 0, 10))).toBe("20/12 23:50");
    });
});
