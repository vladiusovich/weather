import { eq } from "drizzle-orm";
import { generateUUID } from "@utils/generateUUID";
import { diaryHistoryRecords, diaryHistoryRecordsToSymptoms } from "../schema";
import { DbClient } from "./types/dbClient";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";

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

        await this.db.insert(diaryHistoryRecords).values({
            id,
            date: data.date,
            comment: data.comment,
        });

        await this.insertSymptomLinks(id, data);

        return id;
    }

    /** Replace a record's date, comment and symptom set */
    async update(data: DiaryHistoryItem) {
        await this.db.update(diaryHistoryRecords)
            .set({
                date: data.date,
                comment: data.comment,
            })
            .where(eq(diaryHistoryRecords.id, data.id));

        await this.deleteSymptomLinks(data.id);
        await this.insertSymptomLinks(data.id, data);
    }

    /** Delete a record together with its symptom links */
    async delete(id: string) {
        await this.deleteSymptomLinks(id);
        await this.db.delete(diaryHistoryRecords).where(eq(diaryHistoryRecords.id, id));
    }

    private async insertSymptomLinks(recordId: string, data: DiaryHistoryItem) {
        if (data.symptoms.length === 0) {
            return;
        }

        const values = data.symptoms.map((symptom) => ({
            diaryHistoryRecordId: recordId,
            symptomId: symptom.id,
            strengthOfPain: symptom.strengthOfPain,
        }));

        await this.db.insert(diaryHistoryRecordsToSymptoms).values(values);
    }

    private async deleteSymptomLinks(recordId: string) {
        await this.db.delete(diaryHistoryRecordsToSymptoms)
            .where(eq(diaryHistoryRecordsToSymptoms.diaryHistoryRecordId, recordId));
    }
};

