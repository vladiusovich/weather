import { SymptomEntity } from "@db/schema";
import { normalizeSymptomName } from "@domain/diary/symptomName";
import { DiaryImportNote, DiaryImportRows, DiarySnapshot } from "@db/repositories/diaryBackupRepository";
import { CurrentBackupData } from "./format/types";

export interface ImportSummary {
    /** Notes in the file */
    totalNotes: number;
    /** Notes that will be (or were) added */
    addedNotes: number;
    /** Notes already in the diary (same id): left untouched */
    skippedNotes: number;
    /** Symptoms the diary didn't have */
    addedSymptoms: number;
}

export interface ImportPlan {
    rows: DiaryImportRows;
    result: ImportSummary;
}

/**
 * Decides what a backup adds to the diary. Nothing existing is changed:
 * - a note whose id is already in the diary is skipped;
 * - a symptom is matched by id, then by name (ids differ between devices: the default symptoms
 *   are created with random ids on every install), otherwise it is added with the file's id.
 */
export const buildImportPlan = (data: CurrentBackupData, snapshot: DiarySnapshot): ImportPlan => {
    const byId = new Map(snapshot.symptoms.map((s) => [s.id, s]));
    const byName = new Map<string, SymptomEntity>();
    for (const s of snapshot.symptoms) {
        if (!byName.has(normalizeSymptomName(s.name))) {
            byName.set(normalizeSymptomName(s.name), s);
        }
    }

    /** file symptom id -> local symptom id */
    const symptomMap = new Map<string, string>();
    const symptomsToAdd: SymptomEntity[] = [];

    for (const s of data.symptoms) {
        const local = byId.get(s.id) ?? byName.get(normalizeSymptomName(s.name));
        if (local) {
            symptomMap.set(s.id, local.id);
            continue;
        }

        const created: SymptomEntity = { id: s.id, name: s.name, isHidden: s.isHidden };
        symptomsToAdd.push(created);
        byId.set(created.id, created);
        byName.set(normalizeSymptomName(created.name), created);
        symptomMap.set(s.id, created.id);
    }

    const knownNoteIds = new Set(snapshot.noteIds);
    const notesToAdd: DiaryImportNote[] = [];
    let skippedNotes = 0;

    for (const note of data.notes) {
        if (knownNoteIds.has(note.id)) {
            skippedNotes++;
            continue;
        }
        knownNoteIds.add(note.id);

        // two file symptoms may map to one local symptom: a note keeps it once (first wins)
        const links = new Map<string, number>();
        for (const s of note.symptoms) {
            const symptomId = symptomMap.get(s.symptomId)!;
            if (!links.has(symptomId)) {
                links.set(symptomId, s.strength);
            }
        }

        notesToAdd.push({
            id: note.id,
            date: note.date,
            comment: note.comment,
            links: [...links].map(([symptomId, strengthOfPain]) => ({ symptomId, strengthOfPain })),
        });
    }

    return {
        rows: { symptoms: symptomsToAdd, notes: notesToAdd },
        result: {
            totalNotes: data.notes.length,
            addedNotes: notesToAdd.length,
            skippedNotes,
            addedSymptoms: symptomsToAdd.length,
        },
    };
};
