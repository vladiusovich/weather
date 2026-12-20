/** A symptom of the user's list */
export interface Symptom {
    id: string;
    name: string;
    /** Not offered in the note form; notes that mention it keep it */
    isHidden: boolean;
}

/** A symptom as one note mentions it */
export interface NoteSymptom {
    id: string;
    name: string;
    strengthOfPain: number;
}

/** A diary note. A note without symptoms means "feeling good" */
export interface DiaryHistoryItem {
    id: string;
    /** ISO date-time */
    date: string;
    comment: string | null;
    symptoms: NoteSymptom[];
}
