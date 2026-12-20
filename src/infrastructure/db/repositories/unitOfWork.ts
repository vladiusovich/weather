import { DbClient } from "./types/dbClient";
import { SymptomRepository } from "./symptomRepository";
import { DiaryHistoryRepository } from "./diaryHistoryRepository";
import { DiaryStatisticRepository } from "./diaryStatisticRepository";
import { DiaryBackupRepository } from "./diaryBackupRepository";

/**

type TableNameType = 'symptoms' | 'diaryHistoryRecords';

type TableDefinitions = {
symptoms: typeof schema.symptoms;
diaryHistoryRecords: typeof schema.diaryHistoryRecords;
};

type TableModels = {
[K in keyof TableDefinitions]: InferSelectModel<TableDefinitions[K]>;
};
 */

export class UnitOfWork {
    public readonly symptomRepository: SymptomRepository;
    public readonly diaryHistoryRepository: DiaryHistoryRepository;
    public readonly diaryStatisticRepository: DiaryStatisticRepository;
    public readonly diaryBackupRepository: DiaryBackupRepository;

    /**
    private readonly tables: TableDefinitions = {
        symptoms: schema.symptoms,
        diaryHistoryRecords: schema.diaryHistoryRecords,
    };
     */

    constructor(db: DbClient) {
        this.symptomRepository = new SymptomRepository(db);
        this.diaryHistoryRepository = new DiaryHistoryRepository(db);
        this.diaryStatisticRepository = new DiaryStatisticRepository(db);
        this.diaryBackupRepository = new DiaryBackupRepository(db);
    }

    /**
     * Get or create cached GenericRepository instance.
    getRepository<K extends TableNameType>(
        name: K,
        idField: keyof TableModels[K] = 'id'
    ): BaseGenericRepository<TableDefinitions[K], TableModels[K]> {
        const table = this.tables[name];
        return new BaseGenericRepository(this.context, table, idField);
    }
     */
}
