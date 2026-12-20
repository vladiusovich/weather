
export interface HourlyMeteoData {
    time: string[];
    weatherCode: number[];
    apparentTemperature: number[];
    temperature2mMax: number[];
    temperature2mMin: number[];
    temperature2m: number[];
    relativeHumidity2m: number[];
    dewPoint2m: number[];
    precipitationProbability: number[];
    pressureMsl: number[];
    surfacePressure: number[];
    /** m/s */
    windSpeed10m: (number | null)[];
    /** Where the wind blows from, degrees */
    windDirection10m: (number | null)[];
    /** m/s */
    windGusts10m: (number | null)[];
};
