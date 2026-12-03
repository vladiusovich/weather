import { BackupError } from "./backupError";
import { BackupNoteSymptomV1, BackupNoteV1, BackupSymptomV1, CurrentBackupData } from "./types";

const MAX_PAIN = 10;

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === "string" && value.trim().length > 0;

const fail = (message: string): never => {
    throw new BackupError("corrupted", message);
};

const readSymptom = (raw: unknown, index: number): BackupSymptomV1 => {
    if (!isObject(raw)) return fail(`symptoms[${index}] is not an object`);
    if (!isNonEmptyString(raw.id)) return fail(`symptoms[${index}].id is missing`);
    if (!isNonEmptyString(raw.name)) return fail(`symptoms[${index}].name is missing`);
    if (raw.isHidden !== undefined && typeof raw.isHidden !== "boolean") {
        return fail(`symptoms[${index}].isHidden is not a boolean`);
    }

    return { id: raw.id, name: raw.name.trim(), isHidden: raw.isHidden ?? false };
};

const readNoteSymptom = (raw: unknown, path: string, symptomIds: Set<string>): BackupNoteSymptomV1 => {
    if (!isObject(raw)) return fail(`${path} is not an object`);
    if (!isNonEmptyString(raw.symptomId)) return fail(`${path}.symptomId is missing`);
    if (!symptomIds.has(raw.symptomId)) return fail(`${path}.symptomId refers to an unknown symptom`);

    const { strength } = raw;
    if (typeof strength !== "number" || !Number.isFinite(strength) || strength < 0 || strength > MAX_PAIN) {
        return fail(`${path}.strength must be a number from 0 to ${MAX_PAIN}`);
    }

    return { symptomId: raw.symptomId, strength };
};

const readNote = (raw: unknown, index: number, symptomIds: Set<string>): BackupNoteV1 => {
    const path = `notes[${index}]`;

    if (!isObject(raw)) return fail(`${path} is not an object`);
    if (!isNonEmptyString(raw.id)) return fail(`${path}.id is missing`);
    if (typeof raw.date !== "string" || Number.isNaN(Date.parse(raw.date))) {
        return fail(`${path}.date is not a valid date`);
    }
    if (raw.comment !== undefined && raw.comment !== null && typeof raw.comment !== "string") {
        return fail(`${path}.comment is not a string`);
    }
    if (!Array.isArray(raw.symptoms)) return fail(`${path}.symptoms is not a list`);

    return {
        id: raw.id,
        date: raw.date,
        comment: raw.comment ?? null,
        symptoms: raw.symptoms.map((s, i) => readNoteSymptom(s, `${path}.symptoms[${i}]`, symptomIds)),
    };
};

/**
 * Checks data of the current format version and returns a clean copy:
 * unknown fields are dropped, optional ones get their defaults.
 * Runs after the migrations, so only the current version is described here.
 */
export const validateBackupData = (data: unknown): CurrentBackupData => {
    if (!isObject(data)) return fail("data is not an object");
    if (!Array.isArray(data.symptoms)) return fail("data.symptoms is not a list");
    if (!Array.isArray(data.notes)) return fail("data.notes is not a list");

    const symptoms = data.symptoms.map(readSymptom);
    const symptomIds = new Set<string>();
    for (const s of symptoms) {
        if (symptomIds.has(s.id)) fail(`symptom id ${s.id} is repeated`);
        symptomIds.add(s.id);
    }

    const notes = data.notes.map((n, i) => readNote(n, i, symptomIds));

    return { symptoms, notes };
};
