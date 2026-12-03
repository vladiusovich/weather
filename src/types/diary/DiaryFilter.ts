export type DiaryFilterPeriod = "all" | "week" | "month" | "quarter" | "custom";

/** Local days "YYYY-MM-DD", both included; a missing end leaves that side open ("since" / "until") */
export interface DiaryDayRange {
    from: string | null;
    to: string | null;
}

/** Symptom filter option for notes without symptoms ("feeling good") */
export const NO_SYMPTOMS_ID = "__noSymptoms__";

export interface DiaryFilter {
    /** Symptom ids (or NO_SYMPTOMS_ID); a note matches if it has any of them. Empty: any note */
    symptomIds: string[];
    period: DiaryFilterPeriod;
    /** Days of the "custom" period; ignored by the other periods */
    range: DiaryDayRange | null;
    /** Text searched in the symptom names and the comment, case ignored. Empty: any note */
    query: string;
}

export const EMPTY_DIARY_FILTER: DiaryFilter = {
    symptomIds: [],
    period: "all",
    range: null,
    query: "",
};
