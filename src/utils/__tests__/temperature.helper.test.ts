import { formatTemperature, formatTemperatureDelta } from "../temperature.helper";

describe("temperature formatting", () => {
    it("formats whole degrees with a typographic minus", () => {
        expect(formatTemperature(2.4)).toBe("2°");
        expect(formatTemperature(-0.4)).toBe("0°");
        expect(formatTemperature(-3.6)).toBe("−4°");
    });

    it("formats a change with its sign and one decimal", () => {
        expect(formatTemperatureDelta(-6.24)).toBe("−6.2°");
        expect(formatTemperatureDelta(3)).toBe("+3.0°");
        expect(formatTemperatureDelta(0.01)).toBe("0°");
    });
});
