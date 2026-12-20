import { formatKp } from "../kp.helper";

describe("formatKp", () => {
    it.each([
        [0, "0"], [0.33, "0+"], [2.33, "2+"], [2.67, "3−"], [3, "3"], [3.333, "3+"], [8.67, "9−"], [9, "9"],
    ])("%p -> %p", (kp, text) => {
        expect(formatKp(kp)).toBe(text);
    });

    it("returns an empty string for invalid values", () => {
        expect(formatKp(NaN)).toBe("");
        expect(formatKp(-1)).toBe("");
    });
});
