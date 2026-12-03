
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

export interface ImpactGroup {
    /** Average pain of the group's days, null when there are none */
    average: number | null;
    days: number;
    /** average minus the calm-day average; positive means more pain */
    delta: number | null;
};

export interface StormImpact {
    /** Index = days after the storm day: 0 (the storm day itself), 1, 2 */
    lags: ImpactGroup[];
    /** Days with notes and no storm on that day or the 2 days before */
    calm: ImpactGroup;
    /** Storm days in the loaded Kp range */
    stormDays: number;
    /** Enough storm and calm days with notes to show a comparison */
    enoughData: boolean;
};
