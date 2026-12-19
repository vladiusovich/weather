import * as Colors from "@tamagui/colors";
import type { V6ColorScale } from "@tamagui/config/v6-base";
import { palette } from "./src/theme/palette";

// Geomagnetic activity levels (Kp/Ap scale), green -> red -> purple.
// Also used as text color, so light mode takes darker shades to stay readable on white,
// dark mode takes lighter ones to stay readable on near-black.
const kpLight = {
    kpQuiet: "#2E7D32",
    kpUnsettled: "#7C8B00",
    kpActive: "#B26A00",
    kpG1: "#E65100",
    kpG2: "#D84315",
    kpG3: "#C62828",
    kpG4: "#8E0000",
    kpG5: "#6A1B9A",
};

const kpDark = {
    kpQuiet: "#66BB6A",
    kpUnsettled: "#D4E157",
    kpActive: "#FFCA28",
    kpG1: "#FFA726",
    kpG2: "#FF7043",
    kpG3: "#EF5350",
    kpG4: "#FF3355",
    kpG5: "#CE93D8",
};

// Chart series: pain and the Kp overlay (statistics), hourly pressure, temperature, dew point, humidity,
// air quality index, pollutants and pollen. Temperature and dew point share a chart, so do PM2.5 and PM10
// (purple / amber) and NO₂, O₃ and SO₂ (brown / blue / pink): those sets are picked for colorblind separation, and every color
// for 3:1 contrast against the card surface of its mode (white / dark gray) without being too pale.
const chartLight = {
    chartPain: "#568F26",
    chartKp: "#7C5CD6",
    chartPressure: "#1E6FD9",
    chartTemperature: "#D95F24",
    chartDewPoint: "#3949AB",
    chartHumidity: "#00897B",
    chartAqi: "#546E7A",
    chartPm25: "#8E24AA",
    chartPm10: "#B26A00",
    chartNitrogenDioxide: "#795548",
    chartOzone: "#0277BD",
    chartSulphurDioxide: "#C2185B",
    chartPollen: "#558B2F",
};

const chartDark = {
    chartPain: "#8CC152",
    chartKp: "#A78BFA",
    chartPressure: "#64B5F6",
    chartTemperature: "#E07B28",
    chartDewPoint: "#7986CB",
    chartHumidity: "#26A69A",
    chartAqi: "#90A4AE",
    chartPm25: "#CE93D8",
    chartPm10: "#FFB74D",
    chartNitrogenDioxide: "#BCAAA4",
    chartOzone: "#4FC3F7",
    chartSulphurDioxide: "#F06292",
    chartPollen: "#9CCC65",
};

export const themes = {
    light: { ...palette.light, ...kpLight, ...chartLight },
    dark: { ...palette.dark, ...kpDark, ...chartDark },
};

const toScale = (light: object, dark: object) => ({
    light: Object.values(light),
    dark: Object.values(dark),
}) as unknown as V6ColorScale;

/** Status colors: `red-1`…`red-12` and so on */
export const colorScales = {
    red: toScale(Colors.red, Colors.redDark),
    green: toScale(Colors.green, Colors.greenDark),
    yellow: toScale(Colors.yellow, Colors.yellowDark),
};
