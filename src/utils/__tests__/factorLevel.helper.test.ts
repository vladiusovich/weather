import { compareLevels, getFactorLevel, getValueLevel, worseLevel } from "../factorLevel.helper";

describe("getFactorLevel", () => {
    it("rates a change by its absolute value", () => {
        const thresholds = { moderate: 6, strong: 10 };
        expect(getFactorLevel(5.9, thresholds)).toBe("calm");
        expect(getFactorLevel(-6, thresholds)).toBe("moderate");
        expect(getFactorLevel(10, thresholds)).toBe("strong");
    });
});

describe("getValueLevel", () => {
    it("rates a value, not a change: a negative value stays calm", () => {
        const thresholds = { moderate: 16, strong: 21 };
        expect(getValueLevel(15.9, thresholds)).toBe("calm");
        expect(getValueLevel(16, thresholds)).toBe("moderate");
        expect(getValueLevel(21, thresholds)).toBe("strong");
        expect(getValueLevel(-25, thresholds)).toBe("calm");
    });
});

describe("worseLevel", () => {
    it("picks the worse level and treats null as no data", () => {
        expect(worseLevel("calm", "strong")).toBe("strong");
        expect(worseLevel(null, "moderate")).toBe("moderate");
        expect(worseLevel(null, null)).toBeNull();
        expect(compareLevels("moderate", "calm")).toBeGreaterThan(0);
    });
});
