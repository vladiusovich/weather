import { getKpLevel } from "../kpLevel";

describe("getKpLevel", () => {
    it.each([
        [0, "quiet"], [2.33, "quiet"], [2.67, "unsettled"], [3.33, "unsettled"], [4, "active"],
        [4.67, "g1"], [5.33, "g1"], [6, "g2"], [7, "g3"], [8, "g4"], [9, "g5"], [12, "g5"],
    ])("Kp %p -> %p", (kp, level) => {
        expect(getKpLevel(kp)).toBe(level);
    });
});
