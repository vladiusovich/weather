import { toHourlyPoints } from "../openMeteoSeries.helper";

describe("toHourlyPoints", () => {
    it("reads Open-Meteo GMT times as UTC and skips hours without a value", () => {
        expect(toHourlyPoints(
            ["2026-12-02T21:00", "2026-12-02T20:00", "2026-12-02T22:00"],
            [-1.5, 2, null],
        )).toEqual([
            { time: Date.parse("2026-12-02T20:00:00Z"), value: 2 },
            { time: Date.parse("2026-12-02T21:00:00Z"), value: -1.5 },
        ]);
    });
});
