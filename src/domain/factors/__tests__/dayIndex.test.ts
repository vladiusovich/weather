import { calcDayIndex, DayFactorLevels } from "../dayIndex";

const calm: DayFactorLevels = {
    pressure: "calm", temperature: "calm", humidity: "calm", geoMagnetic: "calm", airQuality: "calm", pollen: "calm",
};

describe("calcDayIndex", () => {
    it("takes the worst level and names every factor that gave it", () => {
        const levels: DayFactorLevels = { ...calm, pollen: "strong", temperature: "moderate", pressure: "strong" };

        expect(calcDayIndex(levels)).toEqual({ level: "strong", reasons: ["pressure", "pollen"], missing: [] });
    });

    it("has no reasons on a calm day", () => {
        expect(calcDayIndex(calm)).toEqual({ level: "calm", reasons: [], missing: [] });
    });

    it("reports factors without data instead of counting them as calm", () => {
        const levels: DayFactorLevels = { ...calm, geoMagnetic: null, humidity: "moderate" };

        expect(calcDayIndex(levels)).toEqual({ level: "moderate", reasons: ["humidity"], missing: ["geoMagnetic"] });
    });

    it("ignores a factor that doesn't apply to the place", () => {
        const { pollen: _pollen, ...withoutPollen } = calm;

        expect(calcDayIndex(withoutPollen).missing).toEqual([]);
    });

    it("has no level when nothing has data", () => {
        expect(calcDayIndex({ pressure: null })).toEqual({ level: null, reasons: [], missing: ["pressure"] });
        expect(calcDayIndex({}).level).toBeNull();
    });

    it("counts only the given factors", () => {
        const levels: DayFactorLevels = { ...calm, pollen: "strong", airQuality: null };

        expect(calcDayIndex(levels, ["pressure", "temperature"])).toEqual({ level: "calm", reasons: [], missing: [] });
    });
});
