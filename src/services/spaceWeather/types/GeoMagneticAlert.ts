import { GeoStormLevel } from "@domain/factors/kpForecast";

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
