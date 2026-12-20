import { getApLevel, kpToAp } from "../utils/ap.utils";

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
