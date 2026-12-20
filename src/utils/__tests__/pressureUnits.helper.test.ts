import { convertPressure, formatPressure, formatPressureDelta, getPressureUnit } from "../pressureUnits.helper";

describe("pressure units", () => {
    it("shows mm Hg for Russian and hPa otherwise", () => {
        expect(getPressureUnit("ru")).toBe("mmHg");
        expect(getPressureUnit("ru-RU")).toBe("mmHg");
        expect(getPressureUnit("en")).toBe("hPa");
    });

    it("converts and formats levels and changes", () => {
        expect(convertPressure(1013.25, "mmHg")).toBeCloseTo(760, 0);
        expect(formatPressure(1013.25, "mmHg")).toBe("760");
        expect(formatPressure(1013.25, "hPa")).toBe("1013");
        expect(formatPressureDelta(-8, "mmHg")).toBe("−6.0");
        expect(formatPressureDelta(3, "hPa")).toBe("+3.0");
        expect(formatPressureDelta(0.01, "hPa")).toBe("0");
    });
});
