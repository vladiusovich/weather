/** "observed" = final, "estimated" = real-time estimate, "predicted" = forecast */
export type NoaaKpStatus = "observed" | "estimated" | "predicted";

/** One 3-hour slot of products/noaa-planetary-k-index-forecast.json */
export interface NoaaKpForecastRow {
    /** UTC without a zone suffix, e.g. "2026-12-03T21:00:00" */
    time_tag: string;
    kp: number;
    observed: NoaaKpStatus;
    /** "G1".."G5" or null below storm level */
    noaa_scale: string | null;
}

/**
 * SWPC has changed formats before: older versions sent an array of string arrays
 * with a header row, so the service accepts both shapes.
 */
export type NoaaKpForecastResponse = NoaaKpForecastRow[] | (string | null)[][];
