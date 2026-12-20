
export interface DailyMeteoData {
    /** Day of the place, "YYYY-MM-DD" */
    time: string[];
    weatherCode: number[];
    precipitationProbabilityMean: number[];
    temperature2mMax: number[];
    temperature2mMin: number[];
    /** UTC without a suffix; "" when unknown */
    sunrise?: string[];
    sunset?: string[];
    daylightDuration?: number[];
};
