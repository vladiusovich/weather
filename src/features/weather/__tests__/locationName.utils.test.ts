import { formatCoords, formatLocationName } from "../utils/locationName.utils";

type Parts = Partial<Record<"city" | "district" | "subregion" | "region" | "country", string>>;

const address = (parts: Parts = {}) => ({
    city: null,
    district: null,
    subregion: null,
    region: null,
    country: null,
    ...parts,
});

describe("formatLocationName", () => {
    it("returns null without an address", () => {
        expect(formatLocationName(null)).toBeNull();
        expect(formatLocationName(undefined)).toBeNull();
        expect(formatLocationName(address())).toBeNull();
    });

    it("shows the city with the country", () => {
        expect(formatLocationName(address({ city: "Berlin", region: "Berlin", country: "Germany" })))
            .toBe("Berlin, Germany");
    });

    it("falls back to the nearest administrative area without a city", () => {
        expect(formatLocationName(address({ district: "Mitte", subregion: "Sub", country: "Germany" })))
            .toBe("Mitte, Germany");
        expect(formatLocationName(address({ subregion: "Ruppin", region: "Brandenburg", country: "Germany" })))
            .toBe("Ruppin, Germany");
        expect(formatLocationName(address({ region: "Brandenburg", country: "Germany" })))
            .toBe("Brandenburg, Germany");
    });

    it("ignores blank parts", () => {
        expect(formatLocationName(address({ city: "  ", region: "Bavaria", country: " " })))
            .toBe("Bavaria");
    });

    it("shows only the country when nothing more precise is known", () => {
        expect(formatLocationName(address({ country: "Monaco" }))).toBe("Monaco");
    });

    it("does not repeat a place equal to the country", () => {
        expect(formatLocationName(address({ city: "Singapore", country: "Singapore" }))).toBe("Singapore");
    });
});

describe("formatCoords", () => {
    it("rounds to two decimals", () => {
        expect(formatCoords({ latitude: 52.5167, longitude: 13.3833 })).toBe("52.52°, 13.38°");
        expect(formatCoords({ latitude: -33.8688, longitude: 151.2093 })).toBe("-33.87°, 151.21°");
    });
});
