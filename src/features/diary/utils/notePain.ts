import { NoteSymptom } from "@domain/diary/types";

/** The strongest pain of a note, 0 without symptoms */
export const getMaxPain = (symptoms: NoteSymptom[]): number => {
    return symptoms.reduce((max, s) => Math.max(max, s.strengthOfPain), 0);
};

/** Strongest first, so the most important symptom is read first */
export const sortByPainDesc = (symptoms: NoteSymptom[]): NoteSymptom[] => {
    return [...symptoms].sort((a, b) => b.strengthOfPain - a.strengthOfPain);
};
