/** Whole degrees: 2.4 -> "2°", -0.4 -> "0°", -3.6 -> "−4°" */
export const formatTemperature = (value: number): string => {
    const rounded = Math.round(value);
    return `${rounded < 0 ? "−" : ""}${Math.abs(rounded)}°`;
};

/** A change with its sign, one decimal: −6.2°, +3.0°; zero has no sign */
export const formatTemperatureDelta = (delta: number): string => {
    const value = Math.round(delta * 10) / 10;
    if (value === 0) return "0°";
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}°`;
};
