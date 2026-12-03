import type { LocationGeocodedAddress } from "expo-location";
import { LocationCoords } from "@appTypes/LocationCoords";

type AddressParts = Pick<LocationGeocodedAddress, "city" | "district" | "subregion" | "region" | "country">;

const clean = (value: string | null | undefined) => value?.trim() || null;

/**
 * Nearest place for a reverse-geocoded address: the city, or the closest
 * administrative area when there is no city (village, countryside), plus the country.
 */
export const formatLocationName = (address: AddressParts | null | undefined): string | null => {
    if (!address) return null;

    const place = clean(address.city)
        ?? clean(address.district)
        ?? clean(address.subregion)
        ?? clean(address.region);
    const country = clean(address.country);

    if (!place) return country;
    if (!country || country === place) return place;
    return `${place}, ${country}`;
};

/** Fallback label while the name is unknown: "52.52°, 13.40°" */
export const formatCoords = ({ latitude, longitude }: LocationCoords): string =>
    `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
