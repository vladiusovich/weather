import { kpToThirds } from "@domain/factors/kpLevel";

/**
 * Standard Kp notation in thirds: 2.33 -> "2+", 2.67 -> "3−", 3 -> "3".
 * Negative and NaN values come back as an empty string.
 */
export const formatKp = (kp: number): string => {
    if (!Number.isFinite(kp) || kp < 0) return "";

    const thirds = kpToThirds(Math.min(9, kp));
    const whole = Math.round(thirds / 3);
    const rest = thirds - whole * 3;

    if (rest > 0) return `${whole}+`;
    if (rest < 0) return `${whole}−`;
    return String(whole);
};
