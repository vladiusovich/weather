/** One value per local calendar day */
export interface DailyValue {
    /** Local day, "YYYY-MM-DD" */
    day: string;
    value: number;
}

/** Values by day key to a series, oldest day first */
export const toDailySeries = (byDay: Map<string, number>): DailyValue[] => {
    return [...byDay.entries()]
        .map(([day, value]) => ({ day, value }))
        .sort((a, b) => a.day.localeCompare(b.day));
};
