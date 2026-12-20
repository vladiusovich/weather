import { NoteSymptom } from "@domain/diary/types";

export const requiredSymptoms = (value?: NoteSymptom[]): boolean => {
    return value === undefined || value.length === 0;
};
