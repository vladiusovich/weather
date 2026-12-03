import { NoaaKpStatus } from "@appTypes/spaceWeather/noaaKpForecastResponse";

/** NOAA geomagnetic storm scale: 0 = no storm, 1..5 = G1..G5 */
export type GeoStormLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface KpForecastPoint {
    /** Start of the 3-hour slot, ISO UTC ("...Z") */
    time: string;
    kp: number;
    status: NoaaKpStatus;
    stormLevel: GeoStormLevel;
}

export type GeoAlertKind = "watch" | "warning" | "alert" | "summary" | "cancel";

export interface GeoMagneticAlert {
    productId: string;
    /** e.g. "WATA20", "ALTK05", "WARK06" */
    code: string;
    kind: GeoAlertKind;
    /** ISO UTC */
    issuedAt: string;
    /** Headline line, e.g. "WATCH: Geomagnetic Storm Category G1 Predicted" */
    title: string;
    /** Highest storm level the bulletin mentions (G1..G5), 0 if none */
    stormLevel: GeoStormLevel;
    message: string;
}
