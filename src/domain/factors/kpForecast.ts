/** "observed" = final, "estimated" = real-time estimate, "predicted" = forecast */
export type KpStatus = "observed" | "estimated" | "predicted";

/** NOAA geomagnetic storm scale: 0 = no storm, 1..5 = G1..G5 */
export type GeoStormLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface KpForecastPoint {
    /** Start of the 3-hour slot, ISO UTC ("...Z") */
    time: string;
    kp: number;
    status: KpStatus;
    stormLevel: GeoStormLevel;
}
