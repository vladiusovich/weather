import { diaryHistoryRecords, diaryHistoryRecordsToSymptoms, SymptomEntity, symptoms } from "../schema";
import { DbClient } from "./types/dbClient";

/** What the DB already has: an import is planned against it */
export interface DiarySnapshot {
    symptoms: SymptomEntity[];
    noteIds: string[];
}

export interface DiaryImportNote {
    id: string;
    date: string;
    comment: string | null;
    links: { symptomId: string; strengthOfPain: number }[];
}

export interface DiaryImportRows {
    symptoms: SymptomEntity[];
    notes: DiaryImportNote[];
}

/** Stays under SQLite's limit of bound variables per statement (3 columns × 200 rows) */
const CHUNK_SIZE = 200;

const chunks = <T>(items: T[]) => {
    const result: T[][] = [];
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
        result.push(items.slice(i, i + CHUNK_SIZE));
    }
    return result;
};

export class DiaryBackupRepository {
    constructor(
        protected db: DbClient,
    ) { }

    async getSnapshot(): Promise<DiarySnapshot> {
        const [allSymptoms, notes] = await Promise.all([
            this.db.select().from(symptoms),
            this.db.select({ id: diaryHistoryRecords.id }).from(diaryHistoryRecords),
        ]);

        return { symptoms: allSymptoms, noteIds: notes.map((n) => n.id) };
    }

    /**
     * Reads the snapshot, lets `plan` decide what to insert and inserts it — all in one transaction,
     * so a failed import leaves the diary as it was and a concurrent change can't slip in between.
     *
     * Synchronous on purpose: drizzle's expo-sqlite transaction commits as soon as the callback returns,
     * so anything awaited inside an async callback would run outside the transaction.
     */
    importInTransaction<T>(plan: (snapshot: DiarySnapshot) => { rows: DiaryImportRows; result: T }): T {
        return this.db.transaction((tx) => {
            const snapshot: DiarySnapshot = {
                symptoms: tx.select().from(symptoms).all(),
                noteIds: tx.select({ id: diaryHistoryRecords.id }).from(diaryHistoryRecords).all().map((n) => n.id),
            };

            const { rows, result } = plan(snapshot);

            for (const chunk of chunks(rows.symptoms)) {
                tx.insert(symptoms).values(chunk).run();
            }

            for (const chunk of chunks(rows.notes.map(({ id, date, comment }) => ({ id, date, comment })))) {
                tx.insert(diaryHistoryRecords).values(chunk).run();
            }

            const links = rows.notes.flatMap((note) => note.links.map((link) => ({
                diaryHistoryRecordId: note.id,
                symptomId: link.symptomId,
                strengthOfPain: link.strengthOfPain,
            })));

            for (const chunk of chunks(links)) {
                tx.insert(diaryHistoryRecordsToSymptoms).values(chunk).run();
            }

            return result;
        });
    }
};
