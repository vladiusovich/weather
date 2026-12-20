import { eq } from "drizzle-orm";
import { generateUUID } from "@utils/generateUUID";
import { diaryHistoryRecords, diaryHistoryRecordsToSymptoms } from "../schema";
import { DbClient, DbTransaction } from "./types/dbClient";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";

const insertSymptomLinks = (tx: DbTransaction, recordId: string, data: DiaryHistoryItem) => {
    if (data.symptoms.length === 0) {
        return;
    }

    const values = data.symptoms.map((symptom) => ({
        diaryHistoryRecordId: recordId,
        symptomId: symptom.id,
        strengthOfPain: symptom.strengthOfPain,
    }));

    tx.insert(diaryHistoryRecordsToSymptoms).values(values).run();
};

const deleteSymptomLinks = (tx: DbTransaction, recordId: string) => {
    tx.delete(diaryHistoryRecordsToSymptoms)
        .where(eq(diaryHistoryRecordsToSymptoms.diaryHistoryRecordId, recordId))
        .run();
};

/** Every write is one transaction: a failure halfway never leaves a note without its symptoms */
export class DiaryHistoryRepository {
    constructor(
        protected db: DbClient,
    ) { }

    /** Fetch all records */
    async getAll() {
        const result = await this.db.query.diaryHistoryRecords.findMany({
            with: {
                diaryHistoryRecordsToSymptoms: {
                    with: {
                        symptom: true,
                    },
                },
            },
        });

        return result;
    }

    /** Insert a new record; returns the newly created model (requires SQLite >=3.35) */
    async create(data: DiaryHistoryItem) {
        const id = generateUUID();

        this.db.transaction((tx) => {
            tx.insert(diaryHistoryRecords).values({
                id,
                date: data.date,
                comment: data.comment,
            }).run();

            insertSymptomLinks(tx, id, data);
        });

        return id;
    }

    /** Replace a record's date, comment and symptom set */
    async update(data: DiaryHistoryItem) {
        this.db.transaction((tx) => {
            tx.update(diaryHistoryRecords)
                .set({
                    date: data.date,
                    comment: data.comment,
                })
                .where(eq(diaryHistoryRecords.id, data.id))
                .run();

            deleteSymptomLinks(tx, data.id);
            insertSymptomLinks(tx, data.id, data);
        });
    }

    /** Delete a record together with its symptom links */
    async delete(id: string) {
        this.db.transaction((tx) => {
            deleteSymptomLinks(tx, id);
            tx.delete(diaryHistoryRecords).where(eq(diaryHistoryRecords.id, id)).run();
        });
    }

    /** Bulk insert of ready-made records (used by seeders); chunked to stay under SQLite's variable limit */
    async createRange(items: DiaryHistoryItem[], chunkSize = 200) {
        const records = items.map(({ id, date, comment }) => ({ id, date, comment }));
        const links = items.flatMap((item) => item.symptoms.map((symptom) => ({
            diaryHistoryRecordId: item.id,
            symptomId: symptom.id,
            strengthOfPain: symptom.strengthOfPain,
        })));

        for (let i = 0; i < records.length; i += chunkSize) {
            await this.db.insert(diaryHistoryRecords).values(records.slice(i, i + chunkSize));
        }

        for (let i = 0; i < links.length; i += chunkSize) {
            await this.db.insert(diaryHistoryRecordsToSymptoms).values(links.slice(i, i + chunkSize));
        }
    }

    /** Delete every record together with its symptom links */
    async deleteAll() {
        await this.db.delete(diaryHistoryRecordsToSymptoms);
        await this.db.delete(diaryHistoryRecords);
    }
};

