import { formatPollen } from "../pollen.helper";

describe("formatPollen", () => {
    it("keeps one decimal only for small values", () => {
        expect(formatPollen(4.26)).toBe("4.3");
        expect(formatPollen(123.4)).toBe("123");
    });
});
