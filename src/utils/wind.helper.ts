/** Eight compass points clockwise from north; also the keys of their translations in `meteo.wind.points` */
export const COMPASS_POINTS = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;

export type CompassPoint = (typeof COMPASS_POINTS)[number];

/** Below this speed, m/s, it is calm (Beaufort 0): the direction means nothing */
export const CALM_SPEED = 0.3;

/** Any angle to [0, 360) */
export const normalizeDegrees = (degrees: number): number => ((degrees % 360) + 360) % 360;

/** The nearest of the eight compass points: 315 -> "nw", 350 -> "n" */
export const toCompassPoint = (degrees: number): CompassPoint =>
    COMPASS_POINTS[Math.round(normalizeDegrees(degrees) / 45) % COMPASS_POINTS.length];

/** Where the wind blows to: forecasts give the direction it blows from */
export const toBlowingTo = (from: number): number => normalizeDegrees(from + 180);

/** The direction the wind blows from, degrees; null when there is no data or it is calm */
export const getWindDirection = (
    speed: number | null | undefined,
    direction: number | null | undefined,
): number | null => (
    typeof speed === "number" && speed >= CALM_SPEED && typeof direction === "number" ? direction : null
);
