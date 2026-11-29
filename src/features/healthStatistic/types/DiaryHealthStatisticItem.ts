
/** One value per local calendar day */
export interface DailyValue {
    /** Local day, "YYYY-MM-DD" */
    day: string;
    value: number;
};

export type StatisticPeriod = "week" | "month" | "all";

export type TrendDirection = "better" | "worse" | "stable" | "noData";

export interface Trend {
    /** Average over the last window, null when there are no notes in it */
    current: number | null;
    /** Average over the window before it, null when there are no notes in it */
    previous: number | null;
    /** current - previous; negative means less pain */
    delta: number | null;
    direction: TrendDirection;
};

export interface SymptomStatistic {
    id: string;
    name: string;
    series: DailyValue[];
    weekTrend: Trend;
};
