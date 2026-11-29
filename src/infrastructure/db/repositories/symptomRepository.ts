import { diaryHistoryRecordsToSymptoms, symptoms } from "../schema";
import { DbClient } from "./types/dbClient";
import { count, desc, eq } from "drizzle-orm";
import { SQLiteInsertValue } from "drizzle-orm/sqlite-core";

export class SymptomRepository {
    constructor(
        protected db: DbClient,
    ) { }

    /** Fetch all records */
    async getAll() {
        return this.db.select().from(symptoms);
    }

    async getLatest(limit: number) {
        return this.db
            .select()
            .from(symptoms)
            .orderBy(desc(symptoms.id))
            .limit(limit);
    }

    /** How many diary notes mention each symptom */
    async getUsageCounts() {
        return this.db
            .select({
                symptomId: diaryHistoryRecordsToSymptoms.symptomId,
                count: count(),
            })
            .from(diaryHistoryRecordsToSymptoms)
            .groupBy(diaryHistoryRecordsToSymptoms.symptomId);
    }

    /** Insert a new record; returns the newly created model (requires SQLite >=3.35) */
    async create(data: SQLiteInsertValue<typeof symptoms>) {
        const [item] = await this.db
            .insert(symptoms)
            .values(data)
            .returning();
        return item;
    }

    async update(id: string, data: Partial<Pick<typeof symptoms.$inferInsert, "name" | "isHidden">>) {
        await this.db
            .update(symptoms)
            .set(data)
            .where(eq(symptoms.id, id));
    }

    /** Callers must make sure no note links to it: links have no cascade */
    async delete(id: string) {
        await this.db.delete(symptoms).where(eq(symptoms.id, id));
    }

    async createRange(data: SQLiteInsertValue<typeof symptoms>[]) {
        const [item] = await this.db
            .insert(symptoms)
            .values(data)
            .returning();
        return item;
    }
};

