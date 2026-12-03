import { reuseUnchanged } from "../array.helper";

describe("reuseUnchanged", () => {
    const a = { id: "a", value: 1 };
    const b = { id: "b", value: 2 };

    it("keeps old objects whose content did not change", () => {
        const next = [{ id: "a", value: 1 }, { id: "b", value: 3 }];
        const result = reuseUnchanged([a, b], next, "id");

        expect(result[0]).toBe(a);
        expect(result[1]).toBe(next[1]);
    });

    it("returns the previous array when nothing changed", () => {
        const prev = [a, b];
        expect(reuseUnchanged(prev, [{ ...a }, { ...b }], "id")).toBe(prev);
    });

    it("returns a new array on reorder, removal or addition", () => {
        const prev = [a, b];
        expect(reuseUnchanged(prev, [{ ...b }, { ...a }], "id")).toEqual([b, a]);
        expect(reuseUnchanged(prev, [{ ...a }], "id")).toEqual([a]);

        const added = reuseUnchanged(prev, [{ ...a }, { ...b }, { id: "c", value: 0 }], "id");
        expect(added).not.toBe(prev);
        expect(added[0]).toBe(a);
    });
});
