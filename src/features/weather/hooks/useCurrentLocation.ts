import { useCallback, useEffect, useState } from "react";
import * as Location from "expo-location";
import useAppContext from "@hooks/useAppContext";
import { LocationCoords } from "@appTypes/LocationCoords";

const LOCATION_TIMEOUT_MS = 10_000;

export type LocationStatus = "loading" | "ready" | "denied" | "error";
export type LocationErrorReason = "servicesDisabled" | "timeout" | "unknown";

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

export const useCurrentLocation = () => {
    const { weatherSettings } = useAppContext().appStore.weather;
    const [permission, requestPermission] = Location.useForegroundPermissions();
    const [status, setStatus] = useState<LocationStatus>("loading");
    const [errorReason, setErrorReason] = useState<LocationErrorReason | null>(null);
    const [attempt, setAttempt] = useState(0);

    const permissionStatus = permission?.status;

    useEffect(() => {
        // The expo hook hasn't loaded the permission yet
        if (!permissionStatus) return;

        let cancelled = false;

        const fail = (error: unknown) => {
            if (cancelled) return;
            console.error("Failed to get location:", error);
            setErrorReason(error instanceof LocationError ? error.reason : "unknown");
            setStatus("error");
        };

        if (permissionStatus === "undetermined") {
            // On success `permissionStatus` changes and the effect reruns
            requestPermission()
                .then((result) => {
                    if (!cancelled && result.status === "undetermined") setStatus("denied");
                })
                .catch(fail);
        } else if (permissionStatus === "denied") {
            setStatus("denied");
        } else {
            setStatus("loading");
            getCoords()
                .then((coords) => {
                    if (cancelled) return;
                    weatherSettings.saveLocation(coords);
                    setStatus("ready");
                })
                .catch(fail);
        }

        return () => {
            cancelled = true;
        };
    }, [permissionStatus, attempt, requestPermission, weatherSettings]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);

    return { status, errorReason, retry };
};
