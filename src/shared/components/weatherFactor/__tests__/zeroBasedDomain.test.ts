import { HourlyPoint } from "@domain/factors/hourlySeries";
import { zeroBasedDomain } from "../zeroBasedDomain";

const series = (...values: number[]): HourlyPoint[] => values.map((value, i) => ({ time: i * 3_600_000, value }));

describe("zeroBasedDomain", () => {
    it("runs from 0 to the highest value of all series, rounded up", () => {
        expect(zeroBasedDomain([series(0, 10.2, 20.4), series(7, 7)])).toEqual([0, 21]);
    });

    it("is at least [0, minTop]", () => {
        expect(zeroBasedDomain([series(0, 0, 0)], 10)).toEqual([0, 10]);
        expect(zeroBasedDomain([])).toEqual([0, 1]);
    });
});
