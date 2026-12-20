/** Grains/m³: whole numbers, one decimal below 10: 4.26 -> "4.3", 123.4 -> "123" */
export const formatPollen = (value: number): string =>
    (value < 10 ? `${Math.round(value * 10) / 10}` : `${Math.round(value)}`);
