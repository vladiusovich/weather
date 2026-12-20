import { getWindDirection, toBlowingTo, toCompassPoint } from "../wind.helper";

describe("toCompassPoint", () => {
    it("takes the nearest of the eight points", () => {
        expect(toCompassPoint(0)).toBe("n");
        expect(toCompassPoint(22)).toBe("n");
        expect(toCompassPoint(23)).toBe("ne");
        expect(toCompassPoint(315)).toBe("nw");
    });

    it("closes the circle at north", () => {
        expect(toCompassPoint(337)).toBe("nw");
        expect(toCompassPoint(338)).toBe("n");
        expect(toCompassPoint(360)).toBe("n");
        expect(toCompassPoint(-90)).toBe("w");
    });
});

describe("toBlowingTo", () => {
    it("is opposite to where the wind blows from", () => {
        expect(toBlowingTo(315)).toBe(135);
        expect(toBlowingTo(90)).toBe(270);
        expect(toBlowingTo(180)).toBe(0);
    });
});

describe("getWindDirection", () => {
    it("has no direction when it is calm or there is no data", () => {
        expect(getWindDirection(0.2, 90)).toBeNull();
        expect(getWindDirection(null, 90)).toBeNull();
        expect(getWindDirection(5, undefined)).toBeNull();
    });

    it("keeps north, which is 0", () => {
        expect(getWindDirection(5, 0)).toBe(0);
    });
});
