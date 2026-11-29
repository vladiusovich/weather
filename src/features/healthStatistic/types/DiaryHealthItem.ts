
export interface Symptom {
    id: string;
    name: string;
    code?: string;
    strengthOfPain: number;
};

/** A diary note as the statistic sees it. A note without symptoms means "feeling good" */
export interface DiaryHealthItem {
    id: string;
    date: string;
    symptoms: Symptom[];
};
