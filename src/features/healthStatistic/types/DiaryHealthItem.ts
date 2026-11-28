
export interface Symptom {
    id: string;
    name: string;
    code?: string;
    strengthOfPain: number;
};

export interface DiaryHealthItem {
    id: string;
    date: string;
    symptoms: Symptom[];
};
