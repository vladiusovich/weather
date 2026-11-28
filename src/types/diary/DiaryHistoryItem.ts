import { DiaryHistoryRecordsEntity } from "@db/schema";

export interface Symptom {
    id: string;
    name: string;
    code?: string;
    strengthOfPain: number;
};

export interface DiaryHistoryItem extends DiaryHistoryRecordsEntity {
    symptoms: Symptom[];
};
