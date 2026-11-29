import { UnitOfWork } from "@db/repositories/unitOfWork";
import { sortByDate } from "@utils/array.helper";
import { DiaryHealthItem } from "../types/DiaryHealthItem";

class DiaryStatisticService {
    constructor(private unitOfWork: UnitOfWork) { }

    /**
     * All notes, oldest first. Notes without symptoms ("feeling good") are kept:
     * the statistic counts them as pain = 0, otherwise the charts show only bad days.
     */
    public async getDiaryData(): Promise<DiaryHealthItem[]> {
        const result = await this.unitOfWork.diaryStatisticRepository.getAll();
        const historyItems: DiaryHealthItem[] = result.map((record) => ({
            id: record.id,
            date: record.date,
            symptoms: record.diaryHistoryRecordsToSymptoms.map((rel) => ({
                id: rel.symptom.id,
                name: rel.symptom.name,
                strengthOfPain: rel.strengthOfPain,
            })),
        }));

        return sortByDate(historyItems, "date", "asc");
    }
}

export default DiaryStatisticService;
