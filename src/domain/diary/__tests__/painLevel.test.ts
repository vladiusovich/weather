import { getPainLevel } from "../painLevel";

describe("getPainLevel", () => {
    it.each([
        [0, "none"], [1, "low"], [3, "low"], [4, "medium"], [6, "medium"], [7, "high"], [10, "high"],
    ])("%i -> %s", (strength, level) => {
        expect(getPainLevel(strength)).toBe(level);
    });
});
