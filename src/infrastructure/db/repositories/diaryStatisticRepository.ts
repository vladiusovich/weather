import { DbClient } from "./types/dbClient";

export class DiaryStatisticRepository {
    constructor(
        protected db: DbClient,
    ) { }

    async getAll() {
        const result = await this.db.query.diaryHistoryRecords.findMany({
            columns: {
                id: true,
                date: true,
            },
            with: {
                diaryHistoryRecordsToSymptoms: {
                    columns: {
                        strengthOfPain: true,
                    },
                    with: {
                        symptom: {
                            columns: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        return result;
    }
};

