import { useCallback, useEffect, useState } from "react";
import * as Location from "expo-location";
import useAppContext from "@hooks/useAppContext";
import { LocationCoords } from "@appTypes/LocationCoords";
import { formatLocationName } from "../utils/locationName.utils";

const LOCATION_TIMEOUT_MS = 10_000;

export type LocationStatus = "loading" | "ready" | "denied" | "error";
export type LocationErrorReason = "servicesDisabled" | "timeout" | "unknown";

type LocationResult = {
    key: string;
    status: Exclude<LocationStatus, "loading">;
    errorReason: LocationErrorReason | null;
};

class LocationError extends Error {
    constructor(public reason: LocationErrorReason) {
        super(reason);
    }
}

const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> => {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new LocationError("timeout")), ms);
    });

    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const getCoords = async (): Promise<LocationCoords> => {
    if (!(await Location.hasServicesEnabledAsync())) {
        throw new LocationError("servicesDisabled");
    }

    // The last known position is instant; fall back to a fresh GPS fix.
    // Accuracy.High is required: the Android emulator only mocks the GPS provider.
    const position = await Location.getLastKnownPositionAsync()
        ?? await withTimeout(
            Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
            LOCATION_TIMEOUT_MS,
        );

    return position.coords;
};

/** Nearest place name via the system geocoder (no API key); null when it finds nothing */
const getLocationName = async (coords: LocationCoords): Promise<string | null> => {
    const [address] = await Location.reverseGeocodeAsync(coords);
    return formatLocationName(address);
};

export const useCurrentLocation = () => {
    const { weatherSettings } = useAppContext().appStore.weather;
    const [permission, requestPermission] = Location.useForegroundPermissions();
    const [result, setResult] = useState<LocationResult | null>(null);
    const [attempt, setAttempt] = useState(0);

    const permissionStatus = permission?.status;
    // Identifies the current request: a result for another key is stale (still loading)
    const requestKey = `${permissionStatus}:${attempt}`;

    useEffect(() => {
        // The expo hook hasn't loaded the permission yet; "denied" is derived below
        if (!permissionStatus || permissionStatus === "denied") return;

        let cancelled = false;

        const finish = (status: LocationResult["status"], errorReason: LocationErrorReason | null = null) => {
            if (!cancelled) setResult({ key: requestKey, status, errorReason });
        };

        const fail = (error: unknown) => {
            if (cancelled) return;
            console.error("Failed to get location:", error);
            finish("error", error instanceof LocationError ? error.reason : "unknown");
        };

        if (permissionStatus === "undetermined") {
            // On success `permissionStatus` changes and the effect reruns
            requestPermission()
                .then((response) => {
                    if (response.status === "undetermined") finish("denied");
                })
                .catch(fail);
        } else {
            getCoords()
                .then((coords) => {
                    if (cancelled) return;
                    const location = { latitude: coords.latitude, longitude: coords.longitude };
                    weatherSettings.saveLocation(location);
                    finish("ready");

                    // Doesn't block the weather: until it resolves (or if it fails) coordinates are shown
                    getLocationName(location)
                        .then((name) => weatherSettings.saveLocationName(location, name))
                        .catch((error) => console.warn("Failed to resolve location name:", error));
                })
                .catch(fail);
        }

        return () => {
            cancelled = true;
        };
    }, [permissionStatus, requestKey, requestPermission, weatherSettings]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);

    const current = result?.key === requestKey ? result : null;
    const status: LocationStatus = permissionStatus === "denied"
        ? "denied"
        : current?.status ?? "loading";

    return { status, errorReason: current?.errorReason ?? null, retry };
};
