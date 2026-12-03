import { formatKp, getApLevel, getKpLevel, kpToAp } from "../kp.helper";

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

describe("getKpLevel", () => {
    it.each([
        [0, "quiet"], [2.33, "quiet"], [2.67, "unsettled"], [3.33, "unsettled"], [4, "active"],
        [4.67, "g1"], [5.33, "g1"], [6, "g2"], [7, "g3"], [8, "g4"], [9, "g5"], [12, "g5"],
    ])("Kp %p -> %p", (kp, level) => {
        expect(getKpLevel(kp)).toBe(level);
    });
});

describe("kpToAp", () => {
    it.each([
        [0, 0], [0.33, 2], [2, 7], [2.67, 12], [3, 15], [4.67, 39], [5, 48], [9, 400], [-1, 0], [NaN, 0],
    ])("Kp %p -> ap %p", (kp, ap) => {
        expect(kpToAp(kp)).toBe(ap);
    });
});

describe("getApLevel", () => {
    it.each([
        [0, "quiet"], [7, "quiet"], [8, "unsettled"], [16, "active"], [30, "g1"], [50, "g2"], [100, "g3"],
    ])("Ap %p -> %p", (ap, level) => {
        expect(getApLevel(ap)).toBe(level);
    });
});
