
export interface Symptom {
    id: string;
    name: string;
    code?: string;
    strengtOfPain: number;
};

export interface DiaryHealthItem {
    id: string;
    date: string;
    symptoms: Symptom[];
};
