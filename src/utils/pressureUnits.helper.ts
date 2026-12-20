/** Pressure unit shown to the user; all calculations and thresholds stay in hPa */
export type PressureUnit = "hPa" | "mmHg";

const MMHG_PER_HPA = 0.750062;

/** Russian users are used to mm Hg, others get hPa */
export const getPressureUnit = (language: string): PressureUnit =>
    (language.toLowerCase().startsWith("ru") ? "mmHg" : "hPa");

export const convertPressure = (hPa: number, unit: PressureUnit): number =>
    (unit === "mmHg" ? hPa * MMHG_PER_HPA : hPa);

/** A level: 1013.4 hPa -> "1013" hPa / "760" mm Hg */
export const formatPressure = (hPa: number, unit: PressureUnit): string =>
    String(Math.round(convertPressure(hPa, unit)));

/** A change with its sign, one decimal: −6.2, +3.0; zero has no sign */
export const formatPressureDelta = (deltaHPa: number, unit: PressureUnit): string => {
    const value = Math.round(convertPressure(deltaHPa, unit) * 10) / 10;
    if (value === 0) return "0";
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}`;
};
